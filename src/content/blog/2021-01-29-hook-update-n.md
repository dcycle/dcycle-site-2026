---
title:  "hook_update_N(), a powerful and dangerous tool to use sparingly"
translated_title: "hook_update_N(), un outil puissant et dangereux à utiliser avec parcimonie"
id: 2021-01-29
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
  - planet
permalink: /blog/2021-01-29/hook_update_n/
redirect_from:
  - /blog/2021-01-29/
  - /node/2021-01-29/
---

<!-- lang: en -->

What is hook_update_N()?
-----

Let's say you are developing a Drupal module (custom or contrib) which tracks how many visitors landed on specific node pages, version 1 of your code might track visitors by nid (node id) in the database using a table like this:

| nid       | visitors |
|-----------|----------|
| 1         | 4        |
| 13        | 22       |

Let's set aside the debate over whether the above is a good idea or not, but once your code has been deployed live to production sites, that's what the data will look like.

This module might work very well for a long time, and then you might have the need to track not only nodes but also, say, taxonomy term pages. You might reengineer to look like this:

| type   | id        | visitors |
|--------|-----------|----------|
| node   | 1         | 4        |
| node   | 13        | 22       |
| term   | 4         | 16       |

To achieve this change when the first version of your database is already out in the wild, you need to tell target environments to update the database schema. This is done using hook_update_N(), and you would replace the N() by incremental numbers, something like this:

    /**
     * Update database schema to allow for terms, not only nodes.
     */
    function hook_update_9001() {
      ...
    }

If this case 9 is the major version (Drupal 9) and 001 because this is the first update to your code.

Each module tracks which version it's using, so that if code introduces new hook_update_N() functions, it will know to run them only once. You can tell which schema version any installed module is using by running, for example:

    drush ev "print(drupal_get_installed_schema_version('webform'))"

This might tell you, for example, that Webform's current schema is 8621. This means that the latest update hook that was run is [Webform's `hook_update_8621()`](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc). If the codebase introduces `hook_update_8622()`, say, or `hook_update_8640()` (you can skip numbers if need to), then the database will be marked as out of date and running `drush updb` will run the the new hook and update the installed schema version.

If you ever need to re-run an update hook (which happens rather rarely), you can update the schema, like this:

    drush ev "drupal_set_installed_schema_version('webform', 8620)"

So what's wrong with this?
-----

This works well almost all the time, and you can automate your deployment process to update the database, making sure your schemas are always in sync. However as developers and site users it is important to be aware of certain drawbacks of hook_update_N(), which I'll get to in detail:

* `hook_update_N()` tightly couples the database to the code version;
* it makes gradual-deployment on multi-container setups such as Kubernetes fragile (or impossible);
* rollbacks are not possible;
* it can add considerable compexity to deployment of configuration.

The shaky foundation of database-driven websites
-----

The idea of version control is paramount to how we conceive of computer code. If you're following the precepts of continuous deployment, then every version of your code needs to "work" (that is, tests need to pass, or, at the very least, it needs to be installable).

For example, let's assume a bug makes it to your production envrionment for version 5 of your code, and you know this bug was not present on version 4 of your code, you should theoretically be able to check out version 4 and confirm it was working, then figure out what the difference it between version 4 and 5.

In fact this is exactly how things work on static sites such as Jekyll: all your data _and_ your functionality (Javascript) are in your codebase. Each version of your code will be internally coherent, and not rely on an external unversioned database to do something useful.

On database-driven projects based on Drupal or Wordpress, if you check out version 4 of your codebase, it will probably not do anything useful without a database dump _which was created using version 4 of your code_.

Therefore, although we all use version control for our code, in a way we are fooling ourselves, because critical parts of our project are not version-controlled: the database dump, the `./sites/default/files` folder, and the private files folder.

Although it makes sense for certain elements to be a database or on `./sites/default/files`, for example, an encrypted user account password or a user's avatar; for other elements such as your "About page" text, it would really make a lot more sense for this to be under version control.

In fact, the blog post you are reading right now is a [file under version control on Jekyll, which you can see using this link](https://github.com/alberto56/dcycleblog/edit/master/_posts/2021-01-29-hook-update-n.md), and not some collection of opaque, unversioned, entries in database tables with names like `node__body`, `node__field_tags`, `node_field_revision`, which can be changed at a moment's notice by any module's `hook_update_N()` functions.

Oh, did I mention that I love Drupal?

Tight code-database coupling
-----

Let's imagine a world where the database schema never changed. A world where `hook_update_N()` does not even exist.

In such a world, you could take any version of your code, and any version of your database dump (say, the latest version), combine the two on a test environment, and debug errors at will.

In the real world, every time any module updates the database schema, it makes the database more tightly coupled to the current version of the codebase.

Let's take our "number of visitors per entity" code we had earlier: if I use an old codebase which expects my table to contain fields "nid" and "visitors", but my only available database dump has fields "type" "id", "visitors", the history of my carefully version-controlled codebase will be useless, and old versions will fail with an error such as:

    ERROR 1054 (42S22): Unknown column 'id' in 'field list'.

Gradual deployments
-----

Mostly we think of Drupal sites as being on a server with one copy of the codebase, and one copy of the database. So the concept of keeping the database and code "in sync" makes sense.

But as more and more teams use containers and Kubernetes-type container-orchestration systems, high-traffic sites might have, say, one performance-optimized database, and then 5, 10 or 20 load-balanced copies of your PHP code.

Acquia uses such a setup behind the scenes for its cloud hosting, so it's good to develop with this in mind. On Acquia's setup, all PHP container use a single, shared database, as well as shared private and public files directories.

But the PHP containers _do not_ share the `/tmp` directory. This means that every time you perform a web request on a server, the load balancer might direct you to a container with its own `/tmp`, whose contents differ from other containers' `/tmp`.

It's important to realize this if your code stuff such as building large files over several web requests, and can lead to hard-to-diagnose bugs such as:

* [#2980276 Webform assumes the /tmp directory is always the same, but if there are multiple servers, each may have its own /tmp directory](https://www.drupal.org/project/webform/issues/2980276)
* [#3170504 On high-availabilities setups with multiple containers, the /tmp directory might differ between calls, make the error message more descriptive](https://www.drupal.org/project/csv_importer/issues/3170504)

But, in addition to providing you with headaches such as the above issues, multiple containers can also allow you to do **gradual deployments of new code**, reducing the cost of potential failure.

For example, let's say you have 20 Drupal containers with 20 copies of your codebase, and each Drupal container is connected to a shared database, and shared files and private files directories. If you are deploying a risky update to your code, you might want to start by deploying it to 25% of the containers (5). Then if there are no adverse effects, scale up to 10 the next day, then the entire 20 the day after.

Code that uses `hook_update_N()` can break this workflow: because all containers share the database, if container 1 has the new version of your code and updates the database accordingly (so that the new database fields are "type" "id", "visitors"); then container 10 (which uses the old version of your code) will fail when it looks up the database field "nid".

Rollbacks
-----

Let's forget about fancy container orchestration and just look at a typical Drupal website. A simple real-world site might have a "contact us" webform and some pages, plus some custom functionality.

Let's say you are deploying a change to your codebase which triggers a hook_update_N(). No matter the amount of unit tests and testing on stage, there is always the possibility that a deployment to production might trigger unforseen issues. Let's assume this is the case here.

A typical deployment-to-production scenario would be:

* You backup your production database.
* You install your new code.
* You run `drush updb` which updates the database schema based on your hook_update_N().
* A few hours pass. Several people fill in your contact form, which means now your database backup from step 1 is out of date.
* You realize your newly-deployed code breaks something which was not caught by your stage testing or your automated tests.

In a situation like this, if you did not have hook_update_N()s in your code, you could simply roll back your codebase on production to the previous version.

However, **this is no longer an option** because your database will not work with previous versions of your codebase: there is no hook_downgrade_N(). You are now forced to live with the latest version of your code, and all the benefits of version-controlling your code are for naught.

Config management
-----

Let us recall the elements which make up a Drupal website:

* Versioned code.
* Unversioned database and file directories.

If you are using configuration management and a dev-stage-production workflow, there is a third category:

* **Configuration, including the list enabled modules, defined node types and fields**, which exist both in the database _and_ in unversioned code.

It is worth recalling a typical workflow:

* add field_new_field to the article node type on your local machine.
* **the field is now in your local development database but not in your codebase**
* drush config-export
* **the field is now in your local development database and also in your codebase**
* do all your testing and push your code to production

At this point your field is in your production codebase _but not_ your production database.

You probably have a deployment script which includes a "drush updb" step. The question is: do you run "drush config-import" _before_ or _after_ "drush updb"?

It turns out this is not that easy a question to answer. (Drush also provides a `drush deploy` command which combines configuration import and database updates.)

Regardless of your deployment process, however, we need to take into account a more troubling possibility:

In addition to relatively benign database schema updates, hook_update_N() **can modify configuration as well**.

In such a case, if you are not careful to run **hook_update_N()** first on your development environment, then **export the resulting configuration**, then run your deployment, you may run into the following problem:

**[#3110362 If an update hook modifies configuration, then old configuration is imported, the changes made by the update hook are forever lost.](https://www.drupal.org/project/drupal/issues/3110362)**

Let's look at a real-world example using the Webform module. Let's install a new Drupal 8 site with Webform 5.23, then export our configuration, then upgrade to Webform 6.x and import our old configuration. We'll look at the kind of headache this can lead to (note to beginners: **do not** do this on a production site, it will completely erase your database).

    composer require drupal/webform:5.23
    drush site-install -y
    drush en webform_ui -y
    drush config-export -y

This puts your current site configuration into code. Among said configuration, let's focus on a single piece of configuration from Webform:

    drush config:get webform.settings settings.default_page_base_path
    # 'webform.settings:settings.default_page_base_path': form

The base path for webforms is "form". This tells Webform to build URLs with a structure such as https://example.com/form/whatever.

Let's now update webform, and our database.

    composer require drupal/webform:6
    drush updb -y
    drush config-import -y

In [Webform's `webform_update_8602()`](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc), the config item webform.settings:settings.default_page_base_path is changed from "form" to "/form".

**But we are re-importing old config, which overwrites this change and reverts webform.settings:settings.default_page_base_path to "form", not "/form"**

To see the type of hard-to-diagnose error to which this might lead, you can now log into your Drupal site, visit /admin/structure/webform, create a webform named "test", and click on the "View" tab.

Because the base path lack the expected leading prefix, you now get the "not found" URL /admin/structure/webform/manage/form/test, instead of the expected /form/test -- a critical bug if you are on a production site.

In addition, this has a number of cascading effects including the creation of badly-formatted URL aliases which you can see at /admin/config/search/path.

If you find yourself in this situation on production, you need to revert your Webform schema version on your development environment, export your config, reimport it on production, and resave your forms, and potentially fix all your paths starting with "form" on /admin/config/search/path so that they start with "/form".

To be fair, this is not the fault of the Webform maintainers. In my opinion it shows a fundamental frailty in hook_update_N() combined with lack of documentation on deployment best practices. However, if we strive for Drupal to be a robust framework, there should not be a single point of failure (in this case not strictly adhering to fickle, badly-documented deployment procedures) which can lead to major instability on production.

How do we fix hook_update_N()?
-----

Here are a few approaches to avoid the potential damage done by hook_update_N():

### Approach 1: don't use hook_update_N()

When possible, you might consider not using hook_update_N() at all. Consider our "number of visitors per node" module from earlier.

Instead of a hook_udate_N(), your code could do something like this:

* Do not change the field name from "nid" to "id". Even though "id" makes more sense, the field is called "nid", just leave it at that.
* Do not expect there to be a "type" field. If your code needs it, for example if creating an entry for the first visitor to a non-node entity, your code can create it.
* Assume an empty "type" means you are dealing with a node.

The above approach adds complexity to your code, which you can add to a "storage" abstraction class. Although not ideal, this does away with the need to use hook_update_N().

### Approach 2: Don't use hook_update_N() to update configuration

Updating configuration, as seen previously, is even more dangerous than updating non-configuration database tables. So if at all possible, avoid it.

In the Webform example given above, it might have been reasonable to consider keeping with the old non-leading-slash format for path prefixes, rather than update configuration.

When you absolutely must update configuration, you could consider the possibility that certain users might have reimported old configuration, and provide error-checking and hook_requirements() (displaying error messages on the /admin/reports/status page) accordingly.

### Approach 3: Robust exception handling

Do not assume that your database schema, or your configuration structure, is up-to-date. If you decide to provide a hook_update_N() to update the schema from, for example, "nid" and "visitors" to "type", "id", "visitors", when querying the database, you might want to consider the possibility that for whatever reason the database is not up-to-date. Here is some pseudo-code:

    public function num_visitors_for_entity($id, $type = 'node') : int {
      try {
        return $this->query_database($type, $id);
      }
      catch (\Exception $e) {
        $this->logAndDisplayException($e);
        return 0;
      }
    }

That way, if your database and code are not in sync, it's not going to break your entire site, but rather log an exception and fail gracefully.

### Approach 4: keep config changing logic idempotent and separate from update hooks

Let's look again at [Webform's `webform_update_8602()`](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc), the config item webform.settings:settings.default_page_base_path is changed from "form" to "/form".

I would recommend having a separate function to update config, and call that function from the update hook. That way, if a development team makes the mistake of not updating their configuration before importing it into production, it will become easier to run, say "my_module_update_configuration()".

Then, your hook_requirements() might perform some sanity checks to make sure your configuration is as expected (in this example, that the "webform.settings:settings.default_page_base_path" config item has a leading slash). If this smoke test fails, developers can be directed to run `my_module_update_configuration()` which will update all configuration to the required state.

In addition, `my_module_update_configuration()` can be made idempotent, meaning: no matter how often you run it, you will always end up with the desired state, and never get an error.

Resources
-----

* [hook_update_N() API documentation on drupal.org](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Extension%21module.api.php/function/hook_update_N/8.2.x)

<!-- lang: fr -->

Qu'est-ce que hook_update_N()?
-----

Disons que vous développez un module Drupal (sur mesure ou contrib) qui compte combien de visiteurs ont abouti sur certaines pages de nœuds; la version 1 de votre code pourrait compter les visiteurs par nid (identifiant de nœud) dans la base de données avec une table comme celle-ci :

| nid       | visitors |
|-----------|----------|
| 1         | 4        |
| 13        | 22       |

Laissons de côté le débat sur la question de savoir si c'est une bonne idée ou non; une fois votre code déployé sur des sites de production, c'est à cela que les données ressembleront.

Ce module pourrait très bien fonctionner pendant longtemps, puis vous pourriez avoir besoin de compter non seulement les nœuds, mais aussi, disons, les pages de termes de taxonomie. Vous pourriez le restructurer ainsi :

| type   | id        | visitors |
|--------|-----------|----------|
| node   | 1         | 4        |
| node   | 13        | 22       |
| term   | 4         | 16       |

Pour faire ce changement alors que la première version de votre base de données est déjà dans la nature, vous devez dire aux environnements cibles de mettre à jour le schéma de la base de données. Cela se fait avec hook_update_N(), où vous remplacez N() par des nombres incrémentiels, comme ceci :

    /**
     * Update database schema to allow for terms, not only nodes.
     */
    function hook_update_9001() {
      ...
    }

Dans ce cas, 9 est la version majeure (Drupal 9), et 001 parce que c'est la première mise à jour de votre code.

Chaque module garde la trace de la version qu'il utilise, de sorte que si le code introduit de nouvelles fonctions hook_update_N(), il saura ne les exécuter qu'une seule fois. Vous pouvez savoir quelle version de schéma utilise un module installé en exécutant, par exemple :

    drush ev "print(drupal_get_installed_schema_version('webform'))"

Ceci pourrait vous indiquer, par exemple, que le schéma actuel de Webform est 8621. Cela signifie que le dernier hook de mise à jour exécuté est [`hook_update_8621()` de Webform](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc). Si le code introduit `hook_update_8622()`, disons, ou `hook_update_8640()` (vous pouvez sauter des numéros au besoin), la base de données sera marquée comme désuète, et exécuter `drush updb` lancera le nouveau hook et mettra à jour la version de schéma installée.

Si vous devez réexécuter un hook de mise à jour (ce qui arrive plutôt rarement), vous pouvez mettre à jour le schéma, comme ceci :

    drush ev "drupal_set_installed_schema_version('webform', 8620)"

Alors, quel est le problème?
-----

Cela fonctionne bien presque tout le temps, et vous pouvez automatiser votre processus de déploiement pour mettre à jour la base de données, en vous assurant que vos schémas sont toujours synchronisés. Cependant, en tant que développeurs et utilisateurs de sites, il est important d'être conscient de certains inconvénients de hook_update_N(), que j'aborderai en détail :

* `hook_update_N()` couple étroitement la base de données à la version du code;
* il rend fragile (ou impossible) le déploiement graduel dans des configurations à plusieurs conteneurs comme Kubernetes;
* les retours en arrière ne sont pas possibles;
* il peut ajouter une complexité considérable au déploiement de la configuration.

Les fondations chancelantes des sites web basés sur une base de données
-----

L'idée du contrôle de version est primordiale dans notre façon de concevoir le code informatique. Si vous suivez les préceptes du déploiement continu, chaque version de votre code doit « fonctionner » (c'est-à-dire que les tests doivent réussir ou, à tout le moins, qu'il doit pouvoir être installé).

Par exemple, supposons qu'un bogue se rende dans votre environnement de production pour la version 5 de votre code, et que vous savez que ce bogue n'était pas présent dans la version 4 : vous devriez en théorie pouvoir récupérer la version 4, confirmer qu'elle fonctionnait, puis trouver la différence entre les versions 4 et 5.

En fait, c'est exactement ainsi que les choses fonctionnent avec des sites statiques comme Jekyll : toutes vos données _et_ vos fonctionnalités (Javascript) sont dans votre code. Chaque version de votre code sera cohérente en elle-même, sans dépendre d'une base de données externe non versionnée pour faire quelque chose d'utile.

Dans les projets basés sur une base de données comme Drupal ou Wordpress, si vous récupérez la version 4 de votre code, elle ne fera probablement rien d'utile sans une copie de la base de données _créée avec la version 4 de votre code_.

Par conséquent, bien que nous utilisions tous le contrôle de version pour notre code, d'une certaine façon nous nous leurrons, parce que des parties critiques de notre projet ne sont pas versionnées : la copie de la base de données, le dossier `./sites/default/files`, et le dossier des fichiers privés.

Bien qu'il soit logique que certains éléments se trouvent dans une base de données ou dans `./sites/default/files`, par exemple le mot de passe chiffré d'un compte ou l'avatar d'un utilisateur, pour d'autres éléments comme le texte de votre page « À propos », il serait vraiment beaucoup plus logique qu'ils soient sous contrôle de version.

En fait, l'article que vous lisez en ce moment est un [fichier sous contrôle de version sur Jekyll, que vous pouvez voir avec ce lien](https://github.com/alberto56/dcycleblog/edit/master/_posts/2021-01-29-hook-update-n.md), et non une collection d'entrées opaques et non versionnées dans des tables de base de données ayant des noms comme `node__body`, `node__field_tags`, `node_field_revision`, qui peuvent être modifiées à tout moment par les fonctions `hook_update_N()` de n'importe quel module.

Oh, ai-je mentionné que j'adore Drupal?

Couplage étroit entre le code et la base de données
-----

Imaginons un monde où le schéma de la base de données ne changerait jamais. Un monde où `hook_update_N()` n'existerait même pas.

Dans un tel monde, vous pourriez prendre n'importe quelle version de votre code et n'importe quelle version de votre base de données (disons, la plus récente), combiner les deux dans un environnement de test, et déboguer à volonté.

Dans le monde réel, chaque fois qu'un module met à jour le schéma de la base de données, celle-ci devient plus étroitement couplée à la version actuelle du code.

Reprenons notre code de « nombre de visiteurs par entité » : si j'utilise un ancien code qui s'attend à ce que ma table contienne les champs « nid » et « visitors », mais que ma seule copie de base de données disponible a les champs « type », « id » et « visitors », l'historique de mon code soigneusement versionné sera inutile, et les anciennes versions échoueront avec une erreur comme :

    ERROR 1054 (42S22): Unknown column 'id' in 'field list'.

Déploiements graduels
-----

Nous pensons généralement aux sites Drupal comme étant sur un serveur avec une copie du code et une copie de la base de données. L'idée de garder la base de données et le code « synchronisés » est donc logique.

Mais comme de plus en plus d'équipes utilisent des conteneurs et des systèmes d'orchestration de type Kubernetes, les sites à fort trafic peuvent avoir, disons, une base de données optimisée pour la performance, puis 5, 10 ou 20 copies de votre code PHP avec répartition de charge.

Acquia utilise une telle configuration en coulisse pour son hébergement infonuagique, il est donc bon d'en tenir compte pendant le développement. Dans la configuration d'Acquia, tous les conteneurs PHP utilisent une seule base de données partagée, ainsi que des répertoires partagés de fichiers privés et publics.

Mais les conteneurs PHP _ne partagent pas_ le répertoire `/tmp`. Cela signifie que chaque fois que vous faites une requête web sur un serveur, le répartiteur de charge peut vous diriger vers un conteneur ayant son propre `/tmp`, dont le contenu diffère de celui du `/tmp` des autres conteneurs.

Il est important de le comprendre si votre code fait des choses comme construire de gros fichiers en plusieurs requêtes web, et cela peut mener à des bogues difficiles à diagnostiquer comme :

* [#2980276 Webform assumes the /tmp directory is always the same, but if there are multiple servers, each may have its own /tmp directory](https://www.drupal.org/project/webform/issues/2980276)
* [#3170504 On high-availabilities setups with multiple containers, the /tmp directory might differ between calls, make the error message more descriptive](https://www.drupal.org/project/csv_importer/issues/3170504)

Mais, en plus de vous causer des maux de tête comme les problèmes ci-dessus, plusieurs conteneurs peuvent aussi vous permettre de faire des **déploiements graduels de nouveau code**, ce qui réduit le coût d'un échec potentiel.

Par exemple, disons que vous avez 20 conteneurs Drupal avec 20 copies de votre code, et que chaque conteneur est connecté à une base de données partagée et à des répertoires partagés de fichiers publics et privés. Si vous déployez une mise à jour risquée de votre code, vous pourriez commencer par la déployer sur 25 % des conteneurs (5). Puis, s'il n'y a pas d'effets indésirables, passer à 10 le lendemain, puis aux 20 le surlendemain.

Le code qui utilise `hook_update_N()` peut briser ce flux de travail : comme tous les conteneurs partagent la base de données, si le conteneur 1 a la nouvelle version de votre code et met à jour la base de données en conséquence (de sorte que les nouveaux champs sont « type », « id » et « visitors »), le conteneur 10 (qui utilise l'ancienne version de votre code) échouera lorsqu'il cherchera le champ « nid ».

Retours en arrière
-----

Oublions l'orchestration sophistiquée de conteneurs et regardons simplement un site Drupal typique. Un site simple dans le monde réel pourrait avoir un formulaire web « contactez-nous » et quelques pages, plus quelques fonctionnalités sur mesure.

Disons que vous déployez un changement à votre code qui déclenche un hook_update_N(). Quel que soit le nombre de tests unitaires et de tests en préproduction, il est toujours possible qu'un déploiement en production déclenche des problèmes imprévus. Supposons que c'est le cas ici.

Un scénario typique de déploiement en production serait :

* Vous faites une sauvegarde de votre base de données de production.
* Vous installez votre nouveau code.
* Vous exécutez `drush updb`, qui met à jour le schéma de la base de données en fonction de votre hook_update_N().
* Quelques heures passent. Plusieurs personnes remplissent votre formulaire de contact, ce qui signifie que votre sauvegarde de l'étape 1 est maintenant désuète.
* Vous réalisez que votre nouveau code brise quelque chose qui n'a pas été détecté par vos tests en préproduction ni par vos tests automatisés.

Dans une telle situation, si vous n'aviez pas de hook_update_N() dans votre code, vous pourriez simplement ramener votre code en production à la version précédente.

Cependant, **cette option n'existe plus**, parce que votre base de données ne fonctionnera pas avec les versions précédentes de votre code : il n'y a pas de hook_downgrade_N(). Vous êtes maintenant forcé de vivre avec la dernière version de votre code, et tous les avantages du contrôle de version sont réduits à néant.

Gestion de la configuration
-----

Rappelons les éléments qui composent un site web Drupal :

* Le code versionné.
* La base de données et les répertoires de fichiers, non versionnés.

Si vous utilisez la gestion de configuration et un flux de travail dev-stage-production, il y a une troisième catégorie :

* **La configuration, y compris la liste des modules activés, les types de nœuds et les champs définis**, qui existe à la fois dans la base de données _et_ dans du code non versionné.

Il vaut la peine de rappeler un flux de travail typique :

* ajouter field_new_field au type de nœud article sur votre machine locale.
* **le champ est maintenant dans votre base de données de développement local, mais pas dans votre code**
* drush config-export
* **le champ est maintenant dans votre base de données de développement local et aussi dans votre code**
* faire tous vos tests et pousser votre code en production

À ce stade, votre champ est dans votre code de production, _mais pas_ dans votre base de données de production.

Vous avez probablement un script de déploiement qui comprend une étape « drush updb ». La question est : exécutez-vous « drush config-import » _avant_ ou _après_ « drush updb »?

Il s'avère qu'il n'est pas si facile de répondre à cette question. (Drush offre aussi une commande `drush deploy` qui combine l'importation de la configuration et les mises à jour de la base de données.)

Quel que soit votre processus de déploiement, toutefois, nous devons tenir compte d'une possibilité plus troublante :

En plus de mises à jour relativement bénignes du schéma de la base de données, hook_update_N() **peut aussi modifier la configuration**.

Dans un tel cas, si vous ne prenez pas soin d'exécuter **hook_update_N()** d'abord sur votre environnement de développement, puis d'**exporter la configuration résultante**, puis de faire votre déploiement, vous pourriez rencontrer le problème suivant :

**[#3110362 If an update hook modifies configuration, then old configuration is imported, the changes made by the update hook are forever lost.](https://www.drupal.org/project/drupal/issues/3110362)**

Voyons un exemple concret avec le module Webform. Installons un nouveau site Drupal 8 avec Webform 5.23, exportons notre configuration, puis passons à Webform 6.x et importons notre ancienne configuration. Nous verrons le genre de mal de tête auquel cela peut mener (note aux débutants : **ne faites pas** ceci sur un site de production, cela effacera complètement votre base de données).

    composer require drupal/webform:5.23
    drush site-install -y
    drush en webform_ui -y
    drush config-export -y

Ceci met la configuration actuelle de votre site dans le code. Dans cette configuration, concentrons-nous sur un seul élément provenant de Webform :

    drush config:get webform.settings settings.default_page_base_path
    # 'webform.settings:settings.default_page_base_path': form

Le chemin de base des formulaires web est « form ». Cela indique à Webform de construire des URL ayant une structure comme https://example.com/form/whatever.

Mettons maintenant à jour webform, et notre base de données.

    composer require drupal/webform:6
    drush updb -y
    drush config-import -y

Dans [`webform_update_8602()` de Webform](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc), l'élément de configuration webform.settings:settings.default_page_base_path passe de « form » à « /form ».

**Mais nous réimportons l'ancienne configuration, ce qui écrase ce changement et ramène webform.settings:settings.default_page_base_path à « form », et non « /form »**

Pour voir le type d'erreur difficile à diagnostiquer auquel cela peut mener, vous pouvez maintenant vous connecter à votre site Drupal, visiter /admin/structure/webform, créer un formulaire web nommé « test », et cliquer sur l'onglet « View ».

Comme il manque au chemin de base la barre oblique initiale attendue, vous obtenez maintenant l'URL « introuvable » /admin/structure/webform/manage/form/test, au lieu de /form/test -- un bogue critique si vous êtes sur un site de production.

De plus, cela a plusieurs effets en cascade, dont la création d'alias d'URL mal formés que vous pouvez voir à /admin/config/search/path.

Si vous vous retrouvez dans cette situation en production, vous devez ramener la version du schéma de Webform en arrière sur votre environnement de développement, exporter votre configuration, la réimporter en production, réenregistrer vos formulaires, et possiblement corriger tous vos chemins commençant par « form » dans /admin/config/search/path pour qu'ils commencent par « /form ».

En toute justice, ce n'est pas la faute des mainteneurs de Webform. À mon avis, cela révèle une fragilité fondamentale de hook_update_N(), combinée à un manque de documentation sur les meilleures pratiques de déploiement. Cependant, si nous voulons que Drupal soit un cadre robuste, il ne devrait pas y avoir un seul point de défaillance (dans ce cas, le fait de ne pas suivre à la lettre des procédures de déploiement capricieuses et mal documentées) pouvant mener à une instabilité majeure en production.

Comment corriger hook_update_N()?
-----

Voici quelques approches pour éviter les dommages potentiels causés par hook_update_N() :

### Approche 1 : ne pas utiliser hook_update_N()

Lorsque c'est possible, vous pourriez envisager de ne pas utiliser hook_update_N() du tout. Reprenons notre module de « nombre de visiteurs par nœud ».

Au lieu d'un hook_update_N(), votre code pourrait faire quelque chose comme ceci :

* Ne pas changer le nom du champ de « nid » à « id ». Même si « id » est plus logique, le champ s'appelle « nid », laissez-le ainsi.
* Ne pas s'attendre à ce qu'il y ait un champ « type ». Si votre code en a besoin, par exemple pour créer une entrée pour le premier visiteur d'une entité qui n'est pas un nœud, votre code peut le créer.
* Supposer qu'un « type » vide signifie qu'il s'agit d'un nœud.

L'approche ci-dessus ajoute de la complexité à votre code, que vous pouvez placer dans une classe d'abstraction de « stockage ». Sans être idéal, cela élimine le besoin d'utiliser hook_update_N().

### Approche 2 : ne pas utiliser hook_update_N() pour mettre à jour la configuration

Mettre à jour la configuration, comme nous l'avons vu, est encore plus dangereux que de mettre à jour des tables de base de données qui ne contiennent pas de configuration. Donc, si possible, évitez-le.

Dans l'exemple de Webform donné plus haut, il aurait pu être raisonnable d'envisager de conserver l'ancien format sans barre oblique initiale pour les préfixes de chemin, plutôt que de mettre à jour la configuration.

Lorsque vous devez absolument mettre à jour la configuration, vous pourriez envisager la possibilité que certains utilisateurs aient réimporté une ancienne configuration, et prévoir en conséquence une vérification des erreurs et un hook_requirements() (qui affiche des messages d'erreur sur la page /admin/reports/status).

### Approche 3 : une gestion robuste des exceptions

Ne supposez pas que le schéma de votre base de données, ou la structure de votre configuration, est à jour. Si vous décidez de fournir un hook_update_N() pour faire passer le schéma, par exemple, de « nid » et « visitors » à « type », « id », « visitors », vous pourriez envisager, en interrogeant la base de données, la possibilité que pour une raison quelconque celle-ci ne soit pas à jour. Voici du pseudo-code :

    public function num_visitors_for_entity($id, $type = 'node') : int {
      try {
        return $this->query_database($type, $id);
      }
      catch (\Exception $e) {
        $this->logAndDisplayException($e);
        return 0;
      }
    }

Ainsi, si votre base de données et votre code ne sont pas synchronisés, cela ne brisera pas tout votre site, mais journalisera plutôt une exception et échouera proprement.

### Approche 4 : garder la logique de changement de configuration idempotente et séparée des hooks de mise à jour

Regardons de nouveau [`webform_update_8602()` de Webform](https://git.drupalcode.org/project/webform/-/blob/6.x/includes/webform.install.update.inc) : l'élément de configuration webform.settings:settings.default_page_base_path passe de « form » à « /form ».

Je recommanderais d'avoir une fonction distincte pour mettre à jour la configuration, et d'appeler cette fonction à partir du hook de mise à jour. Ainsi, si une équipe de développement fait l'erreur de ne pas mettre à jour sa configuration avant de l'importer en production, il sera plus facile d'exécuter, disons, « my_module_update_configuration() ».

Ensuite, votre hook_requirements() pourrait effectuer quelques vérifications pour s'assurer que votre configuration est comme prévu (dans cet exemple, que l'élément de configuration « webform.settings:settings.default_page_base_path » a une barre oblique initiale). Si ce test sommaire échoue, on peut demander aux développeurs d'exécuter `my_module_update_configuration()`, qui mettra toute la configuration dans l'état requis.

De plus, `my_module_update_configuration()` peut être rendue idempotente, c'est-à-dire que, peu importe combien de fois vous l'exécutez, vous obtiendrez toujours l'état voulu, et jamais d'erreur.

Ressources
-----

* [Documentation de l'API hook_update_N() sur drupal.org](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Extension%21module.api.php/function/hook_update_N/8.2.x)
