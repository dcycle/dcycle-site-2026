---
title: What is a site deployment module?
translated_title: "Qu'est-ce qu'un module de déploiement de site?"
id: 44
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1385148846
tags:
  - blog
  - planet
permalink: /blog/44/what-site-deployment-module/
redirect_from:
  - /blog/44/
  - /node/44/
---

<!-- lang: en -->

In a Drupal development-staging-production workflow, the best practice is for new features and bug fixes to be developed locally, then moved downstream to the staging environment, and later to production.

Just how changes are pushed downstream varies, but typically the process includes [Features](https://drupal.org/project/features), manual changes to the production user interface, [drush](https://github.com/drush-ops/drush) commands, and written procedures.

Some examples include:

 * A view which is part of a Feature called xyz_feature is modified; the feature is updated and pushed to the git repo; and then the feature is reverted using `drush fr xyz_feature` on the production site.
 * A new default theme is added to the development site and tested, and pushed to the git repo; and then the new theme is selected as default on the production site's `admin/appearance` page.
 * Javascript aggregation is set on the dev site's `admin/config/development/performance` page, and once everything works locally, it is set on the production via the user interface.

This approach is characterized by the following properties:

 * Each incremental deployment is different and must be documented as such.
 * If there exist several environments, one must keep track manually of what "remains to be done" on each environment.
 * The production database is regularly cloned downstream to a staging environment, but it is impossible to tell when was the last time it was cloned.
 * If an environment is out of date and does not contain any important data, it can be deleted and the staging environment can be re-cloned.
 * Many features (for example javascript aggregation) are never in version control, at best only documented in an out-of-date wiki, at worst in the memory of a long-gone developer.
 * New developers clone the staging database to create a local development environment.
 * Automated functional testing by a continuous integration server, if done at all, uses a clone of the staging database.

The main issue I have with this approach is that it overly relies on the database to store important configuration, and the database is not under version control. There is no way to tell who did what, and when.

The deployment module
=====================

Using a deployment module aims to meet the following goals:

 * Everything except content should be in version control: views, the default theme, settings like Javascript aggregation, etc.
 * Incremental deployments should always be performed following the same procedure.
 * Initial deployments (for example for a new developer or for a throwaway environment during an automated test) should be possible without cloning the database.
 * Tests should be run agains a known-good starting point, not a clone of a database.
 * New developers should be up and running without having to clone a database.

Essentially, anything not in version control is unreliable, and cloning the database today can yield a bug which won't be present if you clone the database tomorrow. So we'll avoid cloning the database in most cases.

The [Dcycle manifesto](/en/manifesto/) states that each site should have a deployment module whose job it is to keep track of deployment-related configuration. Once you have settled on a namespace for your project, for example `example`, by convention your deployment module should reside in `sites/*/modules/custom/example_deploy`.

Let's now say that we are starting a project, and our first order of business is to create a specific view: we will create the view, export it as a feature, and make the feature a dependency of our deployment module. Starting now, if all your code is under version control, all new environments (production, continuous integration, testing, new local sites) are deployed the same way, simply by creating a database and enabling the deployment module. Using [Drush](https://github.com/drush-ops/drush), you would call something like:

    echo 'create database example' | mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/example --account-name=root --account-pass=root
    drush en example_deploy -y

The first line creates the database; the second line is the equivalent of clicking though Drupal's installation procedure; and the third line activates the deployment module.

Because you have set your feature to be a dependency of your deployment module, it is activated and your view is deployed.

Incremental deployments
=======================

We want the incremental deployment procedure to always be the same. Also, we don't want it to involve cloning the database, because the database is in an unknown state (it is not under version control). Another reason we don't want to clone the database is because we want to practice our incremental deployment procedure as must as possible, ideally several times a day, to catch any problems before we apply it to the production site.

My incremental deployment procedure, for all my Drupal projects, uses [Drush](https://github.com/drush-ops/drush) and [Registry rebuild](https://drupal.org/project/registry_rebuild), and goes as follows once the new code has been fetched via git:

    drush rr
    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

The first line (`drush rr`) rebuild the registry in case we moved module files since the last deployment. A typical example is moving contrib modules from `sites/all/modules/` to `sites/all/modules/contrib/`: without rebuilding the registry, your site will be broken and all following commands will fail.

`drush vset maintenance_mode 1` sets the site to maintenance mode during the update.

`drush updb -y` runs all update hooks for contrib modules, core, and, importantly, your deployment module (we'll get back to that in a second).

`drush cc all` clears all caches, which can fix some problems during deployment.

On some projects, I have found that running `drush cron` at this point helps avoid hard-to-diagnose problems.

Finally, move your site out of maintenance mode: `drush vset maintenance_mode 0`.

hook_update_N()s
================

Our goal is for all our deployments (features, bug fixes, new modules...) to be channelled though `hook_update_N()s`, so that the incremental deployment procedure introduced above will trigger them. Simply, `hook_update_N()` are functions which are called only once for each environment.

Each environment tracks the last `hook_update_N()` called, and when `drush updb -y` is called, it checks the code for new `hook_update_N()` and runs them if necessary. (`drush updb -y` is the equivalent of visiting the update.php page, but the latter method is unsupported by the Dcycle procedure, because it requires managing PHP timeouts, which we don't want to do).

`hook_update_N()s` is the same tried-and-true mechanism used to update database schemas for Drupal core and contrib modules, so we are not introducing anything new.

Now let's see how a few common tasks can be accomplished the Dcycle way:

Example 1: enabling Javascript aggregation
=========================================

Instead of fiddling with the production environment, leaving no trace of what you've done, here is an ideal workflow for enabling Javascript aggregation:

First, in your issue tracker, *create an issue* explaining why you want to enable aggregation, and take note of the issue number (for example #12345).

Next, *figure out how to enable aggregation in code*. In this case, a little reverse-engineering is required: on your local site, visit `admin/config/development/performance` and inspect the "Aggregate JavaScript files" checkbox, noting its `name` property: `preprocess_js`. This is likely to be a variable. You can confirm that it works by calling `drush vset preprocess_js 1` and reloading `admin/config/development/performance`. Call `drush vset preprocess_js 0` to turn it back off again. Many configuration pages work this way, but in some cases you'll need to work a bit more in order to figure out how to affect a change programmatically, which has the neat side effect of providing you a better understanding of how Drupal works.

Now, simply add the following code to a `hook_update_N()` in your deployment module's .install file:

    /**
     * #12345: Enable javascript aggregation
     */
    function example_deploy_update_7001() {
      variable_set('preprocess_js', 1);
      // you can also do this with Features and the Strongarm module.
    }

Now, calling `drush updb -y` on _any_ environment, including your local environment, should enable Javascript aggregation.

It is important to realize that `hook_update_N()s` are only called on environments where the deployment module is already in place, and not on new deployments. To make sure that new deployments and incremental deployments behave similarly, I call all my update hooks from my hook_install, as described [in a previous post](/en/blog/43/run-all-update-hooks-install-hook/):

    /**
     * Implements hook_install().
     *
     * See http://blog.dcycle.com/node/43
     */
    function example_deploy_install() {
      for ($i = 7001; $i < 8000; $i++) {
        $candidate = 'example_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }

Once you are satisfied with your work, commit it to version control:

    git add sites/all/modules/custom/example_deploy/example_deploy.install
    git commit -am '#12345 Enabled javascript aggregation'
    git push origin master

Now you can deploy this functionality to any other environment using the standard incremental deployment procedure, ideally after your continuous integration server has given you the green (or in the case of [Jenkins](http://jenkins-ci.org), blue) light.

Example 2: changing a view
=========================

If we already have a feature which is a dependency of our deployment module, we can modify our view; update our features using the Features interface at admin/structure/features or using `drush fu xyz_feature -y`; then adding a new `hook_update_N()` to our deployment module:

    /**
     * #12346: Change view to remove html tags from trimmed body
     */
    function example_deploy_update_7002() {
      features_revert(array('xyz_feature' => array('views_view')));
    }

In the above example, `views_view` is the machine name of the Features component affecting views. If you want to revert other components, make sure you're using the 2.x branch of Features, visit the page at `admin/structure/features/xyz_feature/recreate` (where `xyz_feature` is the machine name of your feature), and you'll find the machine names of each component next to its human name (for example `node` for content types, `filter` for text formats, etc.).

Example 3: changing the default theme
=====================================

Say we create a new default theme xyz and want to enable it:

    /**
     * #12347: New theme for the site
     */
    function example_deploy_update_7003() {
      theme_enable(array('xyz'));
      variable_set('theme_default', 'xyz');
    }

Example 4: adding and removing modules
======================================

I normally remove `toolbar` on all my sites and put [`admin_menu`](https://drupal.org/project/admin_menu)'s `admin_menu_toolbar` instead. To deploy the change, add admin_menu to `sites/*/modules/contrib` and add the following code to your deployment module:

    /**
     * #12348: Add a drop-down menu instead of the default menu for admins
     */
    function example_deploy_update_7004() {
      // make sure admin_menu has been downloaded and added to your git repo,
      // or this will fail.
      module_enable(array('admin_menu_toolbar'));
      module_disable(array('toolbar'));
    }

Don't change production directly
================================

Of course, nothing prevents clueless users from modifying views, modules and settings on the production site directly, so I like to add [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) to perform certain checks on each environment: for example, if Javascript aggregation is turned off, you might see a red line on `admin/reports/status` saying "This site is designed to use Javascript aggregation, please turn it back on". You might also check that all your Features are not overridden, that the right theme is on etc. If this technique is used correctly, when a bug is reported on the production site, the `admin/reports/status` page will let you know if any settings on the production site are not what you intended, and what your automated tests expect.

Next steps: automated testing and continuous integration
========================================================

Now that everything we do is in version control, we no longer need to clone databases, except in some very limited circumstances. We can always fire up a new environment and add dummy content for development or testing; and, provided we're using the same commit and the same operating system and version of PHP, etc., we're sure to always get the same result (which is not the case with database cloning).

Specifically, I normally add a .test file in my deployment module which enables the deployment module on a test environment, and runs tests to make sure things are working as expected.

Once that is done, it becomes easy to create a Jenkins continuous integration job to monitor the master branch, and confirm that a new environment can be created and simpletests pass.

<!-- lang: fr -->

Dans un flux de travail Drupal développement-préproduction-production, la meilleure pratique est de développer les nouvelles fonctionnalités et les corrections de bogues localement, puis de les faire passer en aval vers l'environnement de préproduction, et plus tard vers la production.

La façon exacte dont les changements sont poussés en aval varie, mais le processus comprend généralement [Features](https://drupal.org/project/features), des changements manuels à l'interface utilisateur de production, des commandes [drush](https://github.com/drush-ops/drush) et des procédures écrites.

Quelques exemples :

 * Une vue qui fait partie d'une Feature nommée xyz_feature est modifiée; la feature est mise à jour et poussée vers le dépôt git; puis la feature est rétablie avec `drush fr xyz_feature` sur le site de production.
 * Un nouveau thème par défaut est ajouté au site de développement et testé, puis poussé vers le dépôt git; ensuite, le nouveau thème est sélectionné par défaut sur la page `admin/appearance` du site de production.
 * L'agrégation Javascript est activée sur la page `admin/config/development/performance` du site de développement et, une fois que tout fonctionne localement, elle est activée en production au moyen de l'interface utilisateur.

Cette approche se caractérise par les propriétés suivantes :

 * Chaque déploiement incrémentiel est différent et doit être documenté comme tel.
 * S'il existe plusieurs environnements, il faut faire le suivi manuel de ce qui « reste à faire » sur chacun.
 * La base de données de production est régulièrement clonée vers un environnement de préproduction, mais il est impossible de dire quand elle a été clonée pour la dernière fois.
 * Si un environnement est désuet et ne contient aucune donnée importante, il peut être supprimé et l'environnement de préproduction peut être cloné de nouveau.
 * Beaucoup d'éléments (par exemple l'agrégation javascript) ne sont jamais sous contrôle de version; au mieux ils sont documentés dans un wiki désuet, au pire dans la mémoire d'un développeur parti depuis longtemps.
 * Les nouveaux développeurs clonent la base de données de préproduction pour créer un environnement de développement local.
 * Les tests fonctionnels automatisés par un serveur d'intégration continue, s'il y en a, utilisent un clone de la base de données de préproduction.

Le principal problème que je vois dans cette approche est qu'elle repose trop sur la base de données pour stocker de la configuration importante, alors que la base de données n'est pas sous contrôle de version. Il n'y a aucun moyen de savoir qui a fait quoi, et quand.

Le module de déploiement
=====================

L'utilisation d'un module de déploiement vise à atteindre les objectifs suivants :

 * Tout, sauf le contenu, devrait être sous contrôle de version : les vues, le thème par défaut, les paramètres comme l'agrégation Javascript, etc.
 * Les déploiements incrémentiels devraient toujours suivre la même procédure.
 * Les déploiements initiaux (par exemple pour un nouveau développeur ou pour un environnement jetable pendant un test automatisé) devraient être possibles sans cloner la base de données.
 * Les tests devraient être exécutés à partir d'un point de départ réputé bon, et non d'un clone de base de données.
 * Les nouveaux développeurs devraient être fonctionnels sans avoir à cloner une base de données.

Essentiellement, tout ce qui n'est pas sous contrôle de version n'est pas fiable, et cloner la base de données aujourd'hui peut produire un bogue qui ne sera pas présent si vous la clonez demain. Nous éviterons donc de cloner la base de données dans la plupart des cas.

Le [manifeste Dcycle](/fr/manifeste/) énonce que chaque site devrait avoir un module de déploiement dont le rôle est de faire le suivi de la configuration liée au déploiement. Une fois que vous avez choisi un espace de noms pour votre projet, par exemple `example`, votre module de déploiement devrait par convention se trouver dans `sites/*/modules/custom/example_deploy`.

Disons maintenant que nous démarrons un projet, et que notre première tâche est de créer une vue précise : nous créerons la vue, l'exporterons comme feature, et ferons de cette feature une dépendance de notre module de déploiement. À partir de maintenant, si tout votre code est sous contrôle de version, tous les nouveaux environnements (production, intégration continue, tests, nouveaux sites locaux) sont déployés de la même façon, simplement en créant une base de données et en activant le module de déploiement. Avec [Drush](https://github.com/drush-ops/drush), vous exécuteriez quelque chose comme :

    echo 'create database example' | mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/example --account-name=root --account-pass=root
    drush en example_deploy -y

La première ligne crée la base de données; la deuxième équivaut à cliquer à travers la procédure d'installation de Drupal; et la troisième active le module de déploiement.

Comme vous avez fait de votre feature une dépendance de votre module de déploiement, elle est activée et votre vue est déployée.

Déploiements incrémentiels
=======================

Nous voulons que la procédure de déploiement incrémentiel soit toujours la même. Nous ne voulons pas non plus qu'elle implique de cloner la base de données, parce que celle-ci est dans un état inconnu (elle n'est pas sous contrôle de version). Une autre raison de ne pas cloner la base de données est que nous voulons pratiquer notre procédure de déploiement incrémentiel autant que possible, idéalement plusieurs fois par jour, pour détecter tout problème avant de l'appliquer au site de production.

Ma procédure de déploiement incrémentiel, pour tous mes projets Drupal, utilise [Drush](https://github.com/drush-ops/drush) et [Registry rebuild](https://drupal.org/project/registry_rebuild), et se déroule comme suit une fois le nouveau code récupéré avec git :

    drush rr
    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

La première ligne (`drush rr`) reconstruit le registre au cas où nous aurions déplacé des fichiers de module depuis le dernier déploiement. Un exemple typique est le déplacement de modules contrib de `sites/all/modules/` vers `sites/all/modules/contrib/` : sans reconstruction du registre, votre site sera brisé et toutes les commandes suivantes échoueront.

`drush vset maintenance_mode 1` met le site en mode maintenance pendant la mise à jour.

`drush updb -y` exécute tous les hooks de mise à jour des modules contrib, du cœur et, surtout, de votre module de déploiement (nous y reviendrons dans un instant).

`drush cc all` vide toutes les caches, ce qui peut régler certains problèmes pendant le déploiement.

Dans certains projets, j'ai constaté qu'exécuter `drush cron` à ce stade aide à éviter des problèmes difficiles à diagnostiquer.

Enfin, sortez votre site du mode maintenance : `drush vset maintenance_mode 0`.

hook_update_N()
================

Notre but est que tous nos déploiements (fonctionnalités, corrections de bogues, nouveaux modules...) passent par des `hook_update_N()s`, afin que la procédure de déploiement incrémentiel présentée plus haut les déclenche. Simplement, les `hook_update_N()` sont des fonctions qui ne sont appelées qu'une seule fois par environnement.

Chaque environnement garde la trace du dernier `hook_update_N()` appelé, et lorsque `drush updb -y` est exécuté, il cherche de nouveaux `hook_update_N()` dans le code et les exécute au besoin. (`drush updb -y` équivaut à visiter la page update.php, mais cette dernière méthode n'est pas prise en charge par la procédure Dcycle, parce qu'elle exige de gérer les délais d'expiration de PHP, ce que nous ne voulons pas faire).

`hook_update_N()s` est le même mécanisme éprouvé qui sert à mettre à jour les schémas de base de données du cœur de Drupal et des modules contrib, nous n'introduisons donc rien de nouveau.

Voyons maintenant comment quelques tâches courantes peuvent être accomplies à la manière Dcycle :

Exemple 1 : activer l'agrégation Javascript
=========================================

Au lieu de bidouiller l'environnement de production sans laisser de trace de ce que vous avez fait, voici un flux de travail idéal pour activer l'agrégation Javascript :

D'abord, dans votre système de suivi, *créez un billet* expliquant pourquoi vous voulez activer l'agrégation, et notez son numéro (par exemple #12345).

Ensuite, *trouvez comment activer l'agrégation dans le code*. Dans ce cas, un peu de rétro-ingénierie est nécessaire : sur votre site local, visitez `admin/config/development/performance` et inspectez la case à cocher « Aggregate JavaScript files », en notant sa propriété `name` : `preprocess_js`. Il s'agit probablement d'une variable. Vous pouvez confirmer que cela fonctionne en exécutant `drush vset preprocess_js 1` et en rechargeant `admin/config/development/performance`. Exécutez `drush vset preprocess_js 0` pour la désactiver de nouveau. Beaucoup de pages de configuration fonctionnent ainsi, mais dans certains cas il vous faudra travailler un peu plus pour trouver comment effectuer un changement par programmation, ce qui a l'avantage de vous faire mieux comprendre le fonctionnement de Drupal.

Maintenant, ajoutez simplement le code suivant à un `hook_update_N()` dans le fichier .install de votre module de déploiement :

    /**
     * #12345: Enable javascript aggregation
     */
    function example_deploy_update_7001() {
      variable_set('preprocess_js', 1);
      // you can also do this with Features and the Strongarm module.
    }

Désormais, exécuter `drush updb -y` sur _n'importe quel_ environnement, y compris votre environnement local, devrait activer l'agrégation Javascript.

Il est important de comprendre que les `hook_update_N()s` ne sont appelés que sur les environnements où le module de déploiement est déjà en place, et non lors de nouveaux déploiements. Pour m'assurer que les nouveaux déploiements et les déploiements incrémentiels se comportent de façon semblable, j'appelle tous mes hooks de mise à jour à partir de mon hook_install, comme décrit [dans un article précédent](/fr/blogue/43/run-all-update-hooks-install-hook/) :

    /**
     * Implements hook_install().
     *
     * See http://blog.dcycle.com/node/43
     */
    function example_deploy_install() {
      for ($i = 7001; $i < 8000; $i++) {
        $candidate = 'example_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }

Une fois satisfait de votre travail, faites-en un commit :

    git add sites/all/modules/custom/example_deploy/example_deploy.install
    git commit -am '#12345 Enabled javascript aggregation'
    git push origin master

Vous pouvez maintenant déployer cette fonctionnalité sur n'importe quel autre environnement avec la procédure standard de déploiement incrémentiel, idéalement après que votre serveur d'intégration continue vous a donné le feu vert (ou bleu, dans le cas de [Jenkins](http://jenkins-ci.org)).

Exemple 2 : modifier une vue
=========================

Si nous avons déjà une feature qui est une dépendance de notre module de déploiement, nous pouvons modifier notre vue; mettre à jour nos features avec l'interface de Features à admin/structure/features ou avec `drush fu xyz_feature -y`; puis ajouter un nouveau `hook_update_N()` à notre module de déploiement :

    /**
     * #12346: Change view to remove html tags from trimmed body
     */
    function example_deploy_update_7002() {
      features_revert(array('xyz_feature' => array('views_view')));
    }

Dans l'exemple ci-dessus, `views_view` est le nom machine du composant Features qui concerne les vues. Si vous voulez rétablir d'autres composants, assurez-vous d'utiliser la branche 2.x de Features, visitez la page `admin/structure/features/xyz_feature/recreate` (où `xyz_feature` est le nom machine de votre feature), et vous trouverez les noms machine de chaque composant à côté de leur nom lisible (par exemple `node` pour les types de contenu, `filter` pour les formats de texte, etc.).

Exemple 3 : changer le thème par défaut
=====================================

Disons que nous créons un nouveau thème par défaut xyz et que nous voulons l'activer :

    /**
     * #12347: New theme for the site
     */
    function example_deploy_update_7003() {
      theme_enable(array('xyz'));
      variable_set('theme_default', 'xyz');
    }

Exemple 4 : ajouter et retirer des modules
======================================

Je retire normalement `toolbar` de tous mes sites et je mets plutôt `admin_menu_toolbar`, de [`admin_menu`](https://drupal.org/project/admin_menu). Pour déployer ce changement, ajoutez admin_menu à `sites/*/modules/contrib` et ajoutez le code suivant à votre module de déploiement :

    /**
     * #12348: Add a drop-down menu instead of the default menu for admins
     */
    function example_deploy_update_7004() {
      // make sure admin_menu has been downloaded and added to your git repo,
      // or this will fail.
      module_enable(array('admin_menu_toolbar'));
      module_disable(array('toolbar'));
    }

Ne modifiez pas la production directement
================================

Bien sûr, rien n'empêche des utilisateurs mal avisés de modifier les vues, les modules et les paramètres directement sur le site de production; j'aime donc ajouter un [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) pour effectuer certaines vérifications sur chaque environnement : par exemple, si l'agrégation Javascript est désactivée, vous pourriez voir une ligne rouge sur `admin/reports/status` disant « Ce site est conçu pour utiliser l'agrégation Javascript, veuillez la réactiver ». Vous pourriez aussi vérifier que vos Features ne sont pas surchargées, que le bon thème est activé, etc. Si cette technique est bien utilisée, lorsqu'un bogue est signalé sur le site de production, la page `admin/reports/status` vous indiquera si des paramètres du site de production diffèrent de ce que vous aviez prévu, et de ce que vos tests automatisés attendent.

Prochaines étapes : tests automatisés et intégration continue
========================================================

Maintenant que tout ce que nous faisons est sous contrôle de version, nous n'avons plus besoin de cloner des bases de données, sauf dans des circonstances très limitées. Nous pouvons toujours démarrer un nouvel environnement et y ajouter du contenu fictif pour le développement ou les tests; et, pourvu que nous utilisions le même commit, le même système d'exploitation, la même version de PHP, etc., nous sommes sûrs d'obtenir toujours le même résultat (ce qui n'est pas le cas avec le clonage de bases de données).

Plus précisément, j'ajoute normalement à mon module de déploiement un fichier .test qui active le module de déploiement sur un environnement de test, et exécute des tests pour s'assurer que tout fonctionne comme prévu.

Une fois cela fait, il devient facile de créer une tâche d'intégration continue Jenkins pour surveiller la branche master, et confirmer qu'un nouvel environnement peut être créé et que les simpletests réussissent.
