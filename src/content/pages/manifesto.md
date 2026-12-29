---
id: manifesto
title:
  en: Dcycle Manifesto
  fr: Manifeste Dcycle
path:
  fr: /fr/manifeste
  en: /en/manifesto
redirect_from:
  - /manifesto
sections:
- structure: breadcrumb
  ids: ['home']
- structure: body
---

<!-- lang: en -->

Dcycle is a building code for Drupal.

Dcycle defines standards for achieving a dev-stage-production workflow for Drupal development, through proper deployment, test coverage, and continuous integration.

## 1. Standardize your deployment ##

### 1.1. All configuration should be in code. ###

In Drupal 7 this can be achieved using [Features](https://drupal.org/project/features), [Strongarm](https://drupal.org/project/strongarm) and [Context](https://drupal.org/project/context). In Drupal 8 the [Configuration Management System](https://drupal.org/documentation/administer/config) is used.

### 1.2. Initial deployment must be standardized and predictable ###

Initial deployment refers to installing a new environment without data. New environments are installed:

* When the production site comes online
* When your continuous integration system installs a new environment for testing purposes
* When a new team member joins the development team
* When Simpletest installs a new database for testing purposes

Thus, far from being a rare occurrence, initial deployment should happen dozens of times a day in an actively developed project.

A standardized initial deployment limits possible errors. Dcycle initial deployment requires that:

* A deployment module be defined for your site and be placed in `sites/*/modules/custom/[namespace]_deploy` where `[namespace]` is an all-lowercase name relating to your project.
* The deployment module, when enabled on a new Drupal installation, is responsible for setting up the entire environment: the default theme, all dependencies, [features](https://drupal.org/project/features) (in Drupal 7) or config files (in Drupal 8).
* Devel Generate (devel_generate), part of [devel](https://drupal.org/project/devel) can be used to generate dummy content for your new environment for development purposes.
* It is possible to set up a new functional environment with dummy _without_ cloning any database.

Assuming the namespace `demo` and mysql credentials `root/root`, it should be possible to set up a complete working site in a few minutes with the following commands:

    NAMESPACE=demo
    git clone [my git repo]
    cd $NAMESPACE
    echo "create database $NAMESPACE" | mysql -uroot -proot
    drush site-install --db-url="mysql://root:root@localhost/$NAMESPACE" --account-name=root --account-pass=root -y
    drush en "$NAMESPACE"_deploy -y

If [devel](https://drupal.org/project/devel) is present in your git repo, you can create dummy content by:

    drush en devel_generate -y
    drush generate-content

Importantly, your initial deployment procedure must not require database cloning, manual clicking in the interface, or commands other than of the above.

Note that Dcycle does not define any procedure for content staging.

### 1.3. Incremental deployment must be standardized and predictable ###

Incremental deployment refers to changes to your site after it has been deployed. For test or development environments, it is possible to discard them and restart anew with initial deployment. However it is important to use incremental deployment as much as possible during development and testing, because once you have live data on your production site, incremental deployment is the only way to deploy changes.

As with initial deployment, it is important not to define manual procedures or non-standard commands in the command line for incremental deployment. Rather, if your incremental deployment requires changes to your database, these should be implemented via [hook_update_n()](https://api.drupal.org/api/drupal/modules!system!system.api.php/function/hook_update_N/7). Here is an example of what your demo_deploy.install file might look like if you enable a new module and modify a view after your initial deployment.

    demo_deploy_update_7001() {
      # Reverting a feature should not be done in the visual interface
      # or using drush fr, but should rather be done in the hook_update_n().
      # To determine the component name (example views_view), make sure you are
      # using version 2.x of Features, and visit the page for your features.
      # In parentheses you will see the machine name for each component.
      features_revert(array('demo_feature' => array('views_view')));
      module_enable(array('new_module'));
    }

It is important to remember that `hook_update_n()`s will be _not_ be called during initial deployment. It is important, therefore, that whatever takes place in update hooks also takes place during initial deployment. In the above example, it is not necessary to revert features during initial deployment, because features are installed in their most up-to-date status automatically. However `new_module` will not be enabled during initial deployment unless you specifically add it to the list of dependencies in your `.info` file:

    dependencies[] = new_module

Any other code (database queries for modules which do not support Features, for example) must also be called in your deployment module's [hook_install()](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_install/7).

Now, whenever your incrementally deploy new code via git, the procedure should always be the same: run your update hooks and clear your cache. Dcycle also requires that you run cron after incremental deployments.

    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

## 2. Test coverage ##

### 2.1. A development policy ###

Dcycle requires that your site define a development _policy_, and that that policy be automatically tested on the command line where possible.

An example policy for Drupal sites developed by your organization might be:

* The PHP module should never be a dependency for any site
* Simpletest coverage should cover all crucial usecases
* [Coder](https://drupal.org/project/coder)'s Code review should find no errors.

For some projects, your policy might also include such rules as javascript testing with Behat/Mink/Selenium, Internet Explorer testing via remote selenium for Windows, code quality metrics, Vagrant/Puppet DevOps installation testing, or anything else.

### 2.2. Validate your policy as part of your automated tests ###

Dcycle requires that as many rules as possible be tested automatically using the command-line. For example, in the above example, it is possible to automate most of the testing. Your simpletest might confirm that PHP module is disabled after your deployment module has been enabled, and then you can run the following in the command line, where demo is the test group:

    drush test-run demo

    # make sure we have a nice coding style
    drush coder-review --minor --comment demo_custom_module1 demo_custom_module2

Those parts of your policy which are not automatically testable, such as manual code review, should be under the responsibility of a designated team or person who can review changes before pushing them to the production site.

### 2.3. How to determine your test policy ###

Your test policy is a trade-off between the ideal of 100% test coverage, and the reality of business considerations.

Dcycle states that your test policy should satisfy the following criteria:

* You are confident that, if all your automated tests pass, code can be moved to a stable branch and demo environment.
* You are confident that, once your demo environment and stable branch have been manually reviewed in accordance with your test policy, your code can be pushed to the production environment.

It is up to your organization and your client to determine which policy is best for you.

## 3. Continuous integration ##

### 3.1. Using git: keep it simple ###

Dcycle defines a simple, basic usage of git.

At a minimum, these branches should be defined for your project:

* master: all development happens here.
* prod: updated, manually or automatically, upon manual review of the stage site.

Even though prod is technically a branch, it should never diverge from master. Merging master into prod should always be a [fast-forward](http://git-scm.com/book/en/Git-Branching-Basic-Branching-and-Merging) merge. This means that code in master is more advanced than that in prod.

Diverging branches, or feature branches, are unsupported by Dcycle. Generally they are used outside of the Dcycle continuous integration workflow, and merged into master once development is done.

Specifically, Dcycle does not define a procedure for dealing with hotfixes, or changes to the production branch without merge master into prod. If your project is of sufficient complexity to warrent hotfixes, make sure you have a procedure for testing changes first, and propagating them to the master branch.

Dcycle requires, also, that certain environments be defined for your project:

* stage: always reflects the latest commit in master, and may be unstable. If you need to demo your work, the stage environment may be used, in which case you may want to turn off, in your continuous integration server, automatic updating of the stage environment.
* prod: reflects the latest commit to the prod branch..

### 3.2. Set up a continuous integration server ###

Dcycle requires that a Continuous integration (CI) server such as [Jenkins](http://jenkins-ci.org) be set up and visible to your entire team. Only the master branch may be changed directly by developers.

### 3.3. Set up CI jobs to update your branches and environments ###

Dcycle requires that the following CI jobs be set up:

#### *master job* ####

The master job monitors the master branch, and, when it has changed, runs a build which does the following:

* updates the stage site using `hook_update_n()`
* runs your tests on the command-line
* if your tests pass, pushes new code to the prod branch.
* if tests fail, mark the build as failed.

The code for the master job will look something like this:

    # make sure we have access to drush
    export PATH=/path/to/drush:$PATH

    # update the dev site
    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

    # run our tests
    drush cc all
    drush test-run demo

    # make sure we have a nice coding style (optional)
    drush coder-review --minor --comment demo_deploy

Failed master build are owned by the entire team working on a Dcycle project and fixing them should be a top priority.

#### *prod job* ####

This job should:

* update the prod site, and updates the database based on the prod branch.

Dcycle states that this job should not be run automatically, but rather triggered manually after a review of the stage site and code. However, if you are particularly confident in your automated tests, and you can live with the risks of continuous deployment, this job can be automated.

The code for this job might look something like this:

    ssh me@example.com "/path/to/drush -r /path/to/drupal vset maintenance_mode 0"
    ssh me@example.com "git --git-dir=/path/to/drupal/.git --work-tree=/path/to/drupal pull origin master"
    ssh me@example.com "/path/to/drush -r /path/to/drupal updb -y"
    ssh me@example.com "/path/to/drush -r /path/to/drupal cc all"
    ssh me@example.com "/path/to/drush -r /path/to/drupal cron"
    ssh me@example.com "/path/to/drush -r /path/to/drupal vset maintenance_mode 1"

Note that you might also want to limit access to this job to certain members of your team.

### 3.4. Cloning the production database upstream ###

For critical projects you might need to clone your production site into a pre-production environment, for testing. This, too, can be done with a CI job:

    ssh me@example.com "/path/to/drush -r /path/to/drupal sql-dump" > database.sql
    drush sqlc < database.sql

Dcycle states that cloning the database only be done for pre-production testing and that developers not depend on database cloning to set up their local site, but rather use a deployment module.

<!-- lang: fr -->

Dcycle est un code du bâtiment pour Drupal.

Dcycle définit des normes permettant d'obtenir un flux de travail développement-préproduction-production (dev-stage-production) pour le développement Drupal, au moyen d'un déploiement adéquat, d'une bonne couverture de tests et de l'intégration continue.

## 1. Normalisez votre déploiement ##

### 1.1. Toute la configuration devrait être dans le code. ###

Dans Drupal 7, on peut y arriver avec [Features](https://drupal.org/project/features), [Strongarm](https://drupal.org/project/strongarm) et [Context](https://drupal.org/project/context). Dans Drupal 8, on utilise le [système de gestion de la configuration](https://drupal.org/documentation/administer/config).

### 1.2. Le déploiement initial doit être normalisé et prévisible ###

Le déploiement initial désigne l'installation d'un nouvel environnement sans données. De nouveaux environnements sont installés :

* Lorsque le site de production est mis en ligne
* Lorsque votre système d'intégration continue installe un nouvel environnement à des fins de test
* Lorsqu'une nouvelle personne se joint à l'équipe de développement
* Lorsque Simpletest installe une nouvelle base de données à des fins de test

Ainsi, loin d'être un événement rare, le déploiement initial devrait se produire des dizaines de fois par jour dans un projet en développement actif.

Un déploiement initial normalisé limite les erreurs possibles. Le déploiement initial selon Dcycle exige que :

* Un module de déploiement soit défini pour votre site et placé dans `sites/*/modules/custom/[namespace]_deploy`, où `[namespace]` est un nom tout en minuscules lié à votre projet.
* Le module de déploiement, lorsqu'il est activé sur une nouvelle installation de Drupal, soit responsable de mettre en place tout l'environnement : le thème par défaut, toutes les dépendances, les [features](https://drupal.org/project/features) (dans Drupal 7) ou les fichiers de configuration (dans Drupal 8).
* Devel Generate (devel_generate), qui fait partie de [devel](https://drupal.org/project/devel), puisse être utilisé pour générer du contenu factice dans votre nouvel environnement à des fins de développement.
* Il soit possible de mettre en place un nouvel environnement fonctionnel avec du contenu factice _sans_ cloner de base de données.

En supposant l'espace de noms `demo` et les identifiants mysql `root/root`, il devrait être possible de mettre en place un site complet et fonctionnel en quelques minutes avec les commandes suivantes :

    NAMESPACE=demo
    git clone [my git repo]
    cd $NAMESPACE
    echo "create database $NAMESPACE" | mysql -uroot -proot
    drush site-install --db-url="mysql://root:root@localhost/$NAMESPACE" --account-name=root --account-pass=root -y
    drush en "$NAMESPACE"_deploy -y

Si [devel](https://drupal.org/project/devel) est présent dans votre dépôt git, vous pouvez créer du contenu factice ainsi :

    drush en devel_generate -y
    drush generate-content

Fait important, votre procédure de déploiement initial ne doit exiger ni clonage de base de données, ni clics manuels dans l'interface, ni commandes autres que celles ci-dessus.

Notez que Dcycle ne définit aucune procédure pour la préproduction de contenu (content staging).

### 1.3. Le déploiement incrémentiel doit être normalisé et prévisible ###

Le déploiement incrémentiel désigne les changements apportés à votre site après son déploiement. Pour les environnements de test ou de développement, il est possible de les jeter et de recommencer à neuf avec un déploiement initial. Il est toutefois important d'utiliser autant que possible le déploiement incrémentiel pendant le développement et les tests, car, une fois que votre site de production contient des données réelles, le déploiement incrémentiel est la seule façon de déployer des changements.

Comme pour le déploiement initial, il est important de ne pas définir de procédures manuelles ni de commandes non standard en ligne de commande pour le déploiement incrémentiel. Si votre déploiement incrémentiel exige plutôt des changements à votre base de données, ceux-ci devraient être mis en œuvre au moyen de [hook_update_n()](https://api.drupal.org/api/drupal/modules!system!system.api.php/function/hook_update_N/7). Voici un exemple de ce à quoi pourrait ressembler votre fichier demo_deploy.install si vous activez un nouveau module et modifiez une vue après votre déploiement initial.

    demo_deploy_update_7001() {
      # Reverting a feature should not be done in the visual interface
      # or using drush fr, but should rather be done in the hook_update_n().
      # To determine the component name (example views_view), make sure you are
      # using version 2.x of Features, and visit the page for your features.
      # In parentheses you will see the machine name for each component.
      features_revert(array('demo_feature' => array('views_view')));
      module_enable(array('new_module'));
    }

Il est important de se rappeler que les `hook_update_n()` ne seront _pas_ appelés pendant le déploiement initial. Il est donc important que tout ce qui se passe dans les hooks de mise à jour se passe aussi pendant le déploiement initial. Dans l'exemple ci-dessus, il n'est pas nécessaire de rétablir (revert) les features pendant le déploiement initial, car elles sont automatiquement installées dans leur état le plus à jour. Toutefois, `new_module` ne sera pas activé pendant le déploiement initial, à moins que vous ne l'ajoutiez expressément à la liste des dépendances dans votre fichier `.info` :

    dependencies[] = new_module

Tout autre code (des requêtes à la base de données pour des modules qui ne prennent pas en charge Features, par exemple) doit aussi être appelé dans le [hook_install()](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_install/7) de votre module de déploiement.

Désormais, chaque fois que vous déployez du nouveau code de façon incrémentielle avec git, la procédure devrait toujours être la même : exécuter vos hooks de mise à jour et vider votre cache. Dcycle exige aussi que vous exécutiez cron après les déploiements incrémentiels.

    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

## 2. Couverture de tests ##

### 2.1. Une politique de développement ###

Dcycle exige que votre site définisse une _politique_ de développement, et que cette politique soit testée automatiquement en ligne de commande lorsque c'est possible.

Voici un exemple de politique pour les sites Drupal développés par votre organisation :

* Le module PHP ne devrait jamais être une dépendance d'un site
* La couverture Simpletest devrait couvrir tous les cas d'utilisation cruciaux
* La révision de code de [Coder](https://drupal.org/project/coder) ne devrait trouver aucune erreur.

Pour certains projets, votre politique pourrait aussi comprendre des règles comme des tests JavaScript avec Behat/Mink/Selenium, des tests Internet Explorer avec Selenium à distance pour Windows, des mesures de qualité du code, des tests d'installation DevOps avec Vagrant/Puppet, ou toute autre chose.

### 2.2. Validez votre politique dans vos tests automatisés ###

Dcycle exige que le plus grand nombre possible de règles soient testées automatiquement en ligne de commande. Par exemple, dans l'exemple ci-dessus, il est possible d'automatiser la plupart des tests. Votre Simpletest pourrait confirmer que le module PHP est désactivé après l'activation de votre module de déploiement, puis vous pouvez exécuter ce qui suit en ligne de commande, où demo est le groupe de tests :

    drush test-run demo

    # make sure we have a nice coding style
    drush coder-review --minor --comment demo_custom_module1 demo_custom_module2

Les parties de votre politique qui ne peuvent pas être testées automatiquement, comme la révision manuelle du code, devraient relever d'une équipe ou d'une personne désignée, qui peut réviser les changements avant de les pousser vers le site de production.

### 2.3. Comment déterminer votre politique de tests ###

Votre politique de tests est un compromis entre l'idéal d'une couverture de tests de 100 % et la réalité des considérations d'affaires.

Dcycle énonce que votre politique de tests devrait satisfaire aux critères suivants :

* Vous êtes convaincu que, si tous vos tests automatisés réussissent, le code peut passer à une branche stable et à un environnement de démonstration.
* Vous êtes convaincu que, une fois que votre environnement de démonstration et votre branche stable ont été révisés manuellement conformément à votre politique de tests, votre code peut être poussé vers l'environnement de production.

Il appartient à votre organisation et à votre client de déterminer quelle politique vous convient le mieux.

## 3. Intégration continue ##

### 3.1. Utiliser git : restez simple ###

Dcycle définit une utilisation simple et élémentaire de git.

Au minimum, ces branches devraient être définies pour votre projet :

* master : tout le développement se passe ici.
* prod : mise à jour, manuellement ou automatiquement, après une révision manuelle du site de préproduction (stage).

Même si prod est techniquement une branche, elle ne devrait jamais diverger de master. Fusionner master dans prod devrait toujours être une fusion [en avance rapide (fast-forward)](http://git-scm.com/book/en/Git-Branching-Basic-Branching-and-Merging). Cela signifie que le code dans master est plus avancé que celui dans prod.

Les branches divergentes, ou branches de fonctionnalités, ne sont pas prises en charge par Dcycle. En général, elles sont utilisées en dehors du flux d'intégration continue de Dcycle et fusionnées dans master une fois le développement terminé.

En particulier, Dcycle ne définit pas de procédure pour les correctifs urgents (hotfixes), c'est-à-dire les changements à la branche de production sans fusion de master dans prod. Si votre projet est assez complexe pour justifier des correctifs urgents, assurez-vous d'avoir une procédure pour tester d'abord les changements et les propager à la branche master.

Dcycle exige aussi que certains environnements soient définis pour votre projet :

* stage : reflète toujours le dernier commit de master, et peut être instable. Si vous devez faire une démonstration de votre travail, l'environnement stage peut être utilisé; dans ce cas, vous voudrez peut-être désactiver, dans votre serveur d'intégration continue, la mise à jour automatique de l'environnement stage.
* prod : reflète le dernier commit de la branche prod.

### 3.2. Mettez en place un serveur d'intégration continue ###

Dcycle exige qu'un serveur d'intégration continue (CI) comme [Jenkins](http://jenkins-ci.org) soit mis en place et visible pour toute votre équipe. Seule la branche master peut être modifiée directement par les développeurs.

### 3.3. Mettez en place des tâches CI pour mettre à jour vos branches et vos environnements ###

Dcycle exige que les tâches CI suivantes soient mises en place :

#### *tâche master* ####

La tâche master surveille la branche master et, lorsque celle-ci a changé, lance un build qui fait ce qui suit :

* met à jour le site stage au moyen de `hook_update_n()`
* exécute vos tests en ligne de commande
* si vos tests réussissent, pousse le nouveau code vers la branche prod.
* si des tests échouent, marque le build comme ayant échoué.

Le code de la tâche master ressemblera à ceci :

    # make sure we have access to drush
    export PATH=/path/to/drush:$PATH

    # update the dev site
    drush vset maintenance_mode 1
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

    # run our tests
    drush cc all
    drush test-run demo

    # make sure we have a nice coding style (optional)
    drush coder-review --minor --comment demo_deploy

Les builds de master qui échouent sont la responsabilité de toute l'équipe qui travaille sur un projet Dcycle, et leur correction devrait être une priorité absolue.

#### *tâche prod* ####

Cette tâche devrait :

* mettre à jour le site de production, ainsi que la base de données, à partir de la branche prod.

Dcycle énonce que cette tâche ne devrait pas être exécutée automatiquement, mais plutôt déclenchée manuellement après une révision du site stage et du code. Toutefois, si vous avez particulièrement confiance en vos tests automatisés, et que vous pouvez vivre avec les risques du déploiement continu, cette tâche peut être automatisée.

Le code de cette tâche pourrait ressembler à ceci :

    ssh me@example.com "/path/to/drush -r /path/to/drupal vset maintenance_mode 0"
    ssh me@example.com "git --git-dir=/path/to/drupal/.git --work-tree=/path/to/drupal pull origin master"
    ssh me@example.com "/path/to/drush -r /path/to/drupal updb -y"
    ssh me@example.com "/path/to/drush -r /path/to/drupal cc all"
    ssh me@example.com "/path/to/drush -r /path/to/drupal cron"
    ssh me@example.com "/path/to/drush -r /path/to/drupal vset maintenance_mode 1"

Notez que vous voudrez peut-être aussi limiter l'accès à cette tâche à certains membres de votre équipe.

### 3.4. Cloner la base de données de production en amont ###

Pour les projets critiques, vous devrez peut-être cloner votre site de production dans un environnement de préproduction, à des fins de test. Cela aussi peut se faire avec une tâche CI :

    ssh me@example.com "/path/to/drush -r /path/to/drupal sql-dump" > database.sql
    drush sqlc < database.sql

Dcycle énonce que le clonage de la base de données ne devrait servir qu'aux tests de préproduction, et que les développeurs ne devraient pas dépendre du clonage de la base de données pour mettre en place leur site local, mais plutôt utiliser un module de déploiement.
