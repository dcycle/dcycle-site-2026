---
title: Do not use incremental IDs in your code
translated_title: "N'utilisez pas d'identifiants incrémentiels dans votre code"
id: 50
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1390230486
tags:
  - blog
  - planet
permalink: /blog/50/do-not-use-incremental-ids-your-code/
redirect_from:
  - /blog/50/
  - /node/50/
---

<!-- lang: en -->

Drupal uses incremental IDs for such data as taxonomy terms and nodes, but not content types or vocabularies. If, like me, you believe your site's codebase should work with different environments and different databases, your incremental IDs can be different on each environment, causing your code to break.

But wait, you are thinking, I have only one environment: my production environment.

Even if such is the case, there are advantages to be able to spawn new environments independently of the production environment [without cloning the database upstream](/en/blog/48/do-not-clone-database/):

 * Everything you need to create your website, minus the content, is under version control. The production database, being outside version control, should not be needed to install a new environment. See also "[what is a deployment module?](/en/blog/44/what-site-deployment-module/)".
 * New developers can be up and running with a predictable environment and dummy content.
 * Your automated tests, using Drupal's Simpletest, by default deploy a new environment without cloning the database.
 * For predictable results in your continuous integration server, it is best to deploy a new envrionment. The production database is unpredictable and unversioned. If you test it, your test results will be unpredictable as well.
 * Maybe in the future you'll need a separate version of your site with different data (for a new market, perhaps).

Even if you choose to clone the database upstream for development, testing and continuous integration, it is still a good idea to avoid referencing incremental IDs of a particular database, because at some point you might decide that it is important to be able to have environments with different databases.

Example #1: using node IDs in CSS and in template files
-------------------------------------------------------

I have often seen this: particular pages (say, nodes 56 and 400) require particular markup, so we see template files like `page--node--56.tpl.php` and css like this:

    .page-node-56 #content,
    .page-node-400 #content {
       ...
    }

When, as developers, we decide to use this type of code on a website, we are tightly coupling our code, which is under version control, to our database, which is not under version control. In other words our project as a whole can no longer be said to be versioned as it requires a database clone to work correctly.

Also, this creates all sorts of problems: if, for example, a new node needs to be created which has the same characteristics as nodes 56 and 400, one must fiddle with the database (to create the node) _and_ the code. Also, creating automatic tests for something like this is hard because the approach is not based on underlying logic.

A better approach to this problem might be to figure out _why_ nodes 56 and 400 are somehow different than the others. The solution will depend on your answer to that question, and maybe these nodes need to be of a different content type; or maybe some other mechanism should be used. In all cases, though, their ID should be irrelevant to their specificity.

Example #2: filtering a view by taxonomy tag
--------------------------------------------

You might have a website which uses Drupal's default implementation of articles, with a tag taxonomy field. You might decide that all articles tagged with "blog" should appear in your blog, and you might create a new view, filtered to display all articles with the "blog" tag.

Now, you might export your view into a [feature](https://drupal.org/project/features) and, perhaps, make your feature a dependency of a [site deployment module](/en/blog/44/what-site-deployment-module/) (so that enabling this module on a new environment will deploy your blog feature, and do everything else necessary to make your site unique, such as enabling the default theme, etc.).

It is important to understand that with this approach, you are in effect putting an incremental ID into code. You view is in fact filtering by the _ID of the "blog" taxonomy term as it happens to exist on the site used to create the view_. When creating the view, we have no idea what this ID is, but we are saying that in order for our view to work, the "blog" taxonomy term needs to be identical on all environments.

Here is an example of how this bug will play out:

 * This being the most important feature of your site, when creating new environments, the "blog" taxonomy term might always have the ID 1 because it is the first taxonomy term created; you might also be in the habit of cloning your database for new environments, in which case the problem will remain latent.
 * You might decide that such a feature is too "simple" to warrant automated testing; but even if you do define an automated test, your test will run on a new database and will need to create the "blog" taxonomy term in order to validate. Because your tests are separate and simple, the "blog" taxonomy term is probably the only term created during testing, so it, too will have ID 1, and thus your test will pass.
 * Your continuous integration server which monitors changes to your versioned code will run tests against every push, but, again, on a new database, so your tests will pass and your code will be fine.

This might go on for quite some time until, on a given environment, someone decides to create another term _before_ creating the "blog" term. Now the "blog" term will have ID #2 which will break your feature.

Consider, furthermore, that your client decides to create a new view for "jobs" and use the same tag mechanism as for the blog; and perhaps other tags as well. Before long, your entire development cycle becomes dependent on database cloning to work properly.

To come up with a better approach, it is important to understand what we are trying to accomplish; and what taxonomy terms are meant to be used for:

 * The "blog" category here is somehow, logically, immutable and means something very specific. Furthermore, the existence of the blog category is required for our site. Even if its name changes, the _key_ (or underlying identity) of the blog category should always be the same.
 * Taxonomy terms are referenced with incremental IDs (like nodes) and thus, when writing our code, their IDs (and even their existence) cannot be counted upon.

In this case, we are using taxonomy terms for the wrong purpose. Taxonomy terms, like nodes, are meant to be potentially different for each environment: _our code should not depend on them_.

A potential solution in this case would be to create a new field for articles, perhaps a multiple selection field, with "blog" as one of the possible values. Now, when we create a view filtered by the value "blog" in our new field, we are no longer referencing an incremental ID in our code.

I myself made this very mistake with my own website code without realizing it. The code for this website (the one you are reading) is available on Github and the issue for this problem is documented here (no longer available) (I'll try to get around to fixing it soon!).

Deploying a fix to an existing site
-----------------------------------

If you apply these practices from the start of a project, it is relatively straightforward. However, what if a site is already in production with several articles already labelled "blog" (as is the case on the Dcycle website itself)? In this case we need to incrementally deploy the fix. For this, a [site deployment module](/en/blog/44/what-site-deployment-module/) can be of use: in your site deployment module's `.install` file, you can add a new update hook to update all your existing articles labelled "blog", something like:

    /**
     * Use a machine name rather than an incremental ID to display blog items.
     */
    function mysite_deploy_update_7010() {
      // deploy the new version of the view to the target site
      features_revert(array('mysite_feature' => array('views_view')));
      ...
      // cycle through your nodes and add "blog" to your new field for any
      // content labelled "blog".
    }

Of course, you need to test this first with a clone of your production site, perhaps even adding an automatic test to make sure your function works as expected. Also, if you have _a lot_ of nodes, you might need to use the "sandbox" feature of [hook_update_n()](https://api.drupal.org/api/drupal/modules!system!system.api.php/function/hook_update_N/7), to avoid timeouts.

Once all is tested, all that needs to be done, on each environment (production, every developer's laptop, etc.), is run `drush updb -y` on the command line.

Conclusion
----------

Drupal makes it very easy to mix incremental IDs into views and code, and this will work well if you always use the same database on every environment. However, you will quickly run into problems if you want to write automated tests or deploy new sites without cloning the database. Being aware of this can help you write more logical, consistent and predictable code.

<!-- lang: fr -->

Drupal utilise des identifiants incrémentiels pour des données comme les termes de taxonomie et les nœuds, mais pas pour les types de contenu ni les vocabulaires. Si, comme moi, vous croyez que le code de votre site devrait fonctionner avec différents environnements et différentes bases de données, vos identifiants incrémentiels peuvent être différents dans chaque environnement, ce qui brisera votre code.

Mais attendez, pensez-vous, je n'ai qu'un seul environnement : mon environnement de production.

Même si c'est le cas, il y a des avantages à pouvoir créer de nouveaux environnements indépendamment de l'environnement de production, [sans cloner la base de données vers l'amont](/fr/blogue/48/do-not-clone-database/) :

 * Tout ce qu'il vous faut pour créer votre site web, sauf le contenu, est sous contrôle de version. La base de données de production, étant à l'extérieur du contrôle de version, ne devrait pas être nécessaire pour installer un nouvel environnement. Voir aussi « [qu'est-ce qu'un module de déploiement?](/fr/blogue/44/what-site-deployment-module/) ».
 * Les nouveaux développeurs peuvent être opérationnels avec un environnement prévisible et du contenu factice.
 * Vos tests automatisés, avec le Simpletest de Drupal, déploient par défaut un nouvel environnement sans cloner la base de données.
 * Pour des résultats prévisibles dans votre serveur d'intégration continue, il vaut mieux déployer un nouvel environnement. La base de données de production est imprévisible et non versionnée. Si vous la testez, les résultats de vos tests seront imprévisibles eux aussi.
 * Peut-être aurez-vous un jour besoin d'une version distincte de votre site avec des données différentes (pour un nouveau marché, par exemple).

Même si vous choisissez de cloner la base de données vers l'amont pour le développement, les tests et l'intégration continue, il est quand même bon d'éviter de faire référence aux identifiants incrémentiels d'une base de données particulière, parce que vous pourriez décider un jour qu'il est important de pouvoir avoir des environnements avec des bases de données différentes.

Exemple no 1 : utiliser des identifiants de nœuds dans le CSS et les fichiers de gabarit
-------------------------------------------------------

J'ai souvent vu ceci : des pages particulières (disons les nœuds 56 et 400) exigent un balisage particulier, et on voit donc des fichiers de gabarit comme `page--node--56.tpl.php` et du css comme ceci :

    .page-node-56 #content,
    .page-node-400 #content {
       ...
    }

Lorsque, comme développeurs, nous décidons d'utiliser ce type de code dans un site web, nous couplons étroitement notre code, qui est sous contrôle de version, à notre base de données, qui ne l'est pas. Autrement dit, on ne peut plus dire que notre projet dans son ensemble est versionné, puisqu'il exige un clone de la base de données pour fonctionner correctement.

De plus, cela crée toutes sortes de problèmes : si, par exemple, il faut créer un nouveau nœud ayant les mêmes caractéristiques que les nœuds 56 et 400, on doit toucher à la base de données (pour créer le nœud) _et_ au code. En outre, il est difficile de créer des tests automatiques pour quelque chose de ce genre, parce que l'approche n'est pas basée sur une logique sous-jacente.

Une meilleure approche serait de déterminer _pourquoi_ les nœuds 56 et 400 sont différents des autres. La solution dépendra de votre réponse à cette question : ces nœuds doivent peut-être être d'un type de contenu différent, ou un autre mécanisme devrait peut-être être utilisé. Dans tous les cas, toutefois, leur identifiant ne devrait avoir aucun rapport avec leur spécificité.

Exemple no 2 : filtrer une vue par étiquette de taxonomie
--------------------------------------------

Vous pourriez avoir un site web qui utilise la mise en œuvre par défaut des articles dans Drupal, avec un champ de taxonomie pour les étiquettes. Vous pourriez décider que tous les articles étiquetés « blog » doivent apparaître dans votre blogue, et créer une nouvelle vue, filtrée pour afficher tous les articles ayant l'étiquette « blog ».

Vous pourriez ensuite exporter votre vue dans une [feature](https://drupal.org/project/features) et, peut-être, faire de votre feature une dépendance d'un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) (de sorte qu'activer ce module dans un nouvel environnement déploie votre feature de blogue, et fasse tout ce qui est nécessaire pour rendre votre site unique, comme activer le thème par défaut, etc.).

Il est important de comprendre qu'avec cette approche, vous mettez en fait un identifiant incrémentiel dans le code. Votre vue filtre en réalité selon l'_identifiant du terme de taxonomie « blog » tel qu'il se trouve à exister sur le site utilisé pour créer la vue_. En créant la vue, nous n'avons aucune idée de cet identifiant, mais nous disons que pour que notre vue fonctionne, le terme de taxonomie « blog » doit être identique dans tous les environnements.

Voici un exemple de la façon dont ce bogue se manifestera :

 * Comme il s'agit de la fonctionnalité la plus importante de votre site, lors de la création de nouveaux environnements, le terme de taxonomie « blog » pourrait toujours avoir l'identifiant 1, parce que c'est le premier terme créé; vous pourriez aussi avoir l'habitude de cloner votre base de données pour les nouveaux environnements, auquel cas le problème restera latent.
 * Vous pourriez décider qu'une telle fonctionnalité est trop « simple » pour justifier des tests automatisés; mais même si vous définissez un test automatisé, il s'exécutera sur une nouvelle base de données et devra créer le terme de taxonomie « blog » pour faire sa validation. Comme vos tests sont séparés et simples, le terme « blog » est probablement le seul créé pendant les tests; il aura donc lui aussi l'identifiant 1, et votre test réussira.
 * Votre serveur d'intégration continue, qui surveille les changements à votre code versionné, exécutera les tests à chaque push mais, encore une fois, sur une nouvelle base de données; vos tests réussiront donc et votre code semblera correct.

Cela pourrait durer assez longtemps jusqu'à ce que, dans un environnement donné, quelqu'un décide de créer un autre terme _avant_ de créer le terme « blog ». Le terme « blog » aura alors l'identifiant no 2, ce qui brisera votre fonctionnalité.

Imaginez en plus que votre client décide de créer une nouvelle vue pour les « emplois » et d'utiliser le même mécanisme d'étiquettes que pour le blogue; et peut-être d'autres étiquettes aussi. Très vite, tout votre cycle de développement dépend du clonage de la base de données pour bien fonctionner.

Pour trouver une meilleure approche, il est important de comprendre ce que nous essayons d'accomplir, et à quoi sont censés servir les termes de taxonomie :

 * La catégorie « blog » est ici, d'une certaine façon, logiquement immuable et signifie quelque chose de très précis. De plus, l'existence de la catégorie blog est requise pour notre site. Même si son nom change, la _clé_ (ou l'identité sous-jacente) de la catégorie blog devrait toujours être la même.
 * Les termes de taxonomie sont référencés par des identifiants incrémentiels (comme les nœuds) et donc, lorsque nous écrivons notre code, nous ne pouvons pas compter sur leurs identifiants (ni même sur leur existence).

Dans ce cas, nous utilisons les termes de taxonomie à mauvais escient. Les termes de taxonomie, comme les nœuds, sont censés être potentiellement différents dans chaque environnement : _notre code ne devrait pas en dépendre_.

Une solution possible serait de créer un nouveau champ pour les articles, peut-être un champ à sélection multiple, avec « blog » comme une des valeurs possibles. Maintenant, lorsque nous créons une vue filtrée par la valeur « blog » de notre nouveau champ, nous ne faisons plus référence à un identifiant incrémentiel dans notre code.

J'ai moi-même commis cette erreur avec le code de mon propre site web sans m'en rendre compte. Le code de ce site web (celui que vous lisez) est disponible sur Github, et le billet concernant ce problème est documenté ici (n'est plus disponible) (j'essaierai de le corriger bientôt!).

Déployer une correction sur un site existant
-----------------------------------

Si vous appliquez ces pratiques dès le début d'un projet, c'est relativement simple. Mais qu'en est-il si un site est déjà en production avec plusieurs articles déjà étiquetés « blog » (comme c'est le cas du site web Dcycle lui-même)? Dans ce cas, nous devons déployer la correction de façon incrémentielle. Un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) peut alors être utile : dans le fichier `.install` de votre module de déploiement de site, vous pouvez ajouter un nouveau hook de mise à jour pour mettre à jour tous vos articles existants étiquetés « blog », quelque chose comme :

    /**
     * Use a machine name rather than an incremental ID to display blog items.
     */
    function mysite_deploy_update_7010() {
      // deploy the new version of the view to the target site
      features_revert(array('mysite_feature' => array('views_view')));
      ...
      // cycle through your nodes and add "blog" to your new field for any
      // content labelled "blog".
    }

Bien sûr, vous devez d'abord tester cela avec un clone de votre site de production, et peut-être même ajouter un test automatique pour vous assurer que votre fonction marche comme prévu. De plus, si vous avez _beaucoup_ de nœuds, vous devrez peut-être utiliser la fonctionnalité « sandbox » de [hook_update_n()](https://api.drupal.org/api/drupal/modules!system!system.api.php/function/hook_update_N/7), pour éviter les délais d'attente dépassés.

Une fois que tout est testé, il ne reste plus, dans chaque environnement (la production, le portable de chaque développeur, etc.), qu'à exécuter `drush updb -y` en ligne de commande.

Conclusion
----------

Drupal rend très facile de mêler des identifiants incrémentiels aux vues et au code, et cela fonctionnera bien si vous utilisez toujours la même base de données dans chaque environnement. Cependant, vous rencontrerez vite des problèmes si vous voulez écrire des tests automatisés ou déployer de nouveaux sites sans cloner la base de données. En être conscient peut vous aider à écrire du code plus logique, plus cohérent et plus prévisible.
