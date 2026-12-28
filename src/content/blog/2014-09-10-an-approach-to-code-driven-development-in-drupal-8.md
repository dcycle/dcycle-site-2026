---
title: An approach to code-driven development in Drupal 8
translated_title: "Une approche du développement piloté par le code dans Drupal 8"
author: admin
id: 68
created: 1410380934
tags:
  - blog
  - planet
permalink: /blog/68/approach-code-driven-development-drupal-8/
redirect_from:
  - /blog/68/
  - /node/68/
---

<!-- lang: en -->

What is code-driven development and why is it done?
---------------------------------------------------

Code-driven development is the practice of placing all development in code. How can development not be in code?, you ask.

In Drupal, what makes your site unique is often configuration which resides in the database: the current theme, active modules, module-specific configuration, content types, and so on.

For the purpose of this article, our goal will be for all _configuration_ (the current theme, the content types, module-specific config, the active module list...) to be in _code_, and only _content_ to be in the database. There are several advantages to this approach:

 * Because all our configuration is in code, we can package all of it into a single module, which we'll call a [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module). When enabled, this module should provide a fully workable site without any content.
 * When a site deployment module is combined with generated content, it becomes possible to create new instances of a website [without cloning the database](http://blog.dcycle.com/blog/48/do-not-clone-database). [Devel](https://www.drupal.org/project/devel)'s `devel_generate` module, and [Realistic Dummy Content](https://www.drupal.org/project/realistic_dummy_content) can be used to create realistic dummy content. This makes on-ramping new developers easy and consistent.
 * Because unversioned databases are not required to be cloned to set up new environments, your continuous integration server can set up new instances of your site based on a known good starting point, making tests more robust.

Code-driven development for Drupal 7
------------------------------------

Before moving on to D8, let's look at a typical D7 workflow: The technique I use for developing in Drupal 7 is making sure I have one or more [features](http://drupal.org/project/features) with my content types, views, [contexts](http://drupal.org/project/context), and so on; as well as a [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module) which contains, in its `.install` file, [update hooks](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) which revert my features when needed, enable new modules, and programmatically set configuration which can't be exported via features. That way,

 * incrementally deploying sites is as simple as calling `drush updb -y` (to run new update hooks).
 * deploying a site for the first time (or redeploying it from scratch) requires creating the database, enabling our site deployment module (which [runs all or update hooks](http://blog.dcycle.com/blog/43/run-all-update-hooks-install-hook)), and optionally generating dummy content if required. For example: `drush si -y && drush en mysite_deploy -y && drush en devel_generate && drush generate-content 50`.

I have been using this technique for a few years on all my D7 projects and, in this article, I will explore how something similar can be done in D8.

New in Drupal 8: configuration management
-----------------------------------------

If, like me, you are using [features](http://drupal.org/project/features) exclusively to deploy websites (as opposed to using it to bundle generic functionality, for example having a "blog" feature, or a "calendar" feature you can add to any site), config management will replace features in D8. In D7, [context](https://www.drupal.org/project/context) is used to provide the ability to export block placement to features, and [strongarm](https://www.drupal.org/project/strongarm) exports variables. In D8, variables no longer exist, and block placement is now exportable. All of these modules are thus no longer needed.

They are replaced by the concept of [configuration management](https://www.drupal.org/documentation/administer/config), a central API for importing and exporting configuration as yml files.

Configuration management and site UUIDs
---------------------------------------

In Drupal 8, [sites are now assigned a UUID on install](https://www.drupal.org/node/2133325) and configuration can only be synchronized between sites having the same UUID. This is fine if the site has been cloned at some point from one environment to another, but as mentioned above, we are avoiding database cloning: we want it to be possible to install a brand new instance of a site at any time.

We thus need a mechanism to assign the same UUID to all instances of our site, but still allow us to reinstall it without cloning the database.

The solution I am using is to assign a site UUID in the site deployment module. Thus, in Drupal 8, my site deployment module's `.module` file looks like this:

    /**
     * @file
     * site deployment functions
     */
    use Drupal\Core\Extension\InfoParser;

    /**
     * Updates dependencies based on the site deployment's info file.
     *
     * If during the course of development, you add a dependency to your
     * site deployment module's .info file, increment the update hook
     * (see the .install module) and this function will be called, making
     * sure dependencies are enabled.
     */
    function mysite_deploy_update_dependencies() {
      $parser = new InfoParser;
      $info_file = $parser->parse(drupal_get_path('module', 'mysite_deploy') . '/mysite_deploy.info.yml');
      if (isset($info_file['dependencies'])) {
        \Drupal::service('module_installer')->install($info_file['dependencies'], TRUE);
      }
    }

    /**
     * Set the UUID of this website.
     *
     * By default, reinstalling a site will assign it a new random UUID, making
     * it impossible to sync configuration with other instances. This function
     * is called by site deployment module's .install hook.
     *
     * @param $uuid
     *   A uuid string, for example 'e732b460-add4-47a7-8c00-e4dedbb42900'.
     */
    function mysite_deploy_set_uuid($uuid) {
      \Drupal::configFactory() ->getEditable('system.site')
        ->set('uuid', $uuid)
        ->save();
    }

And the site deployment module's .install file looks like this:

    /**
     * @file
     * site deployment install functions
     */

    /**
     * Implements hook_install().
     */
    function mysite_deploy_install() {
      // This module is designed to be enabled on a brand new instance of
      // Drupal. Settings its uuid here will tell this instance that it is
      // in fact the same site as any other instance. Therefore, all local
      // instances, continuous integration, testing, dev, and production
      // instances of a codebase will have the same uuid, enabling us to
      // sync these instances via the config management system.
      // See also https://www.drupal.org/node/2133325
      mysite_deploy_set_uuid('e732b460-add4-47a7-8c00-e4dedbb42900');
      for ($i = 8001; $i < 9000; $i++) {
        $candidate = 'mysite_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }

    /**
     * Update dependencies and revert features
     */
    function mysite_deploy_update_8003() {
      // If you add a new dependency during your development:
      // (1) add your dependency to your .info file
      // (2) increment the number in this function name (example: change
      //     change 8003 to 8004)
      // (3) now, on each target environment, running drush updb -y
      //     will call the mysite_deploy_update_dependencies() function
      //     which in turn will enable all new dependencies.
      mysite_deploy_update_dependencies();
    }

The only real difference between a site deployment module for D7 and D8, thus, is that the D8 version must define a UUID common to all instances of a website (local, dev, prod, testing...).

Configuration management directories: active, staging, deploy
-------------------------------------------------------------

Out of the box, there are two directories which can contain config management yml files:

 * The *active* directory, which is always empty and unused. It used to be there to store your active configuration, and it is still possible to do so, but [I'm not sure how](https://www.drupal.org/node/2323529). We can ignore this directory for our purposes.
 * The *staging* directory, which can contain `.yml` files to be imported into a target site. (For this to work, as mentioned above, the `.yml` files will need to have been generated by a site having the same UUID as the target site, or else you will get an error message -- on the GUI the error message makes sense, but on the command line you [will get the cryptic "There were errors validating the config synchronization."](https://github.com/drush-ops/drush/issues/807)).

I will propose a workflow which ignores the staging directory as well, for the following reasons:

 * First, the staging directory is placed in `sites/default/files/`, a directory which contains user data and is explicitly ignored in Drupal's `example.gitignore` file (which makes sense). In our case, we want this information to reside in our git directory.
 * Second, my team has come to rely heavily on reinstalling Drupal and our site deployment module when things get corrupted locally. When you reinstall Drupal using `drush si`, the staging directory is deleted, so even if we did have the staging directory in git, we would be prevented from running `drush si -y && drush en mysite_deploy -y`, which we don't want.
 * Finally, you might want your config directory to be outside of your Drupal root, for security reasons.

For all of these reasons, we will add a new "deploy" configuration directory and put it in our git repo, but outside of our Drupal root.

Our directory hierarchy will now look like this:

    mysite
      .git
      deploy
        README.txt
        ...
      drupal_root
        CHANGELOG.txt
        core
        ...

You can also have your deploy directory inside your Drupal root, but keep in mind that certain configuration information are sensitive, containing email addresses and the like. We'll see later on how to tell Drupal how it can find your "deploy" directory.

Getting started: creating your Drupal instance
----------------------------------------------

Let's get started. Make sure you have version 7.x of Drush (compatible with Drupal 8), and create your git repo:

    mkdir mysite
    cd mysite
    mkdir deploy
    echo "Contains config meant to be deployed, see http://blog.dcycle.com/blog/68" >> deploy/README.txt
    drush dl drupal-8.0.x
    mv drupal* drupal_root
    cp drupal_root/example.gitignore drupal_root/.gitignore
    git init
    git add .
    git commit -am 'initial commit'

Now let's install our first instance of the site:

    cd drupal_root
    echo 'create database mysite'|mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/mysite -y

Now create a site deployment module: [here is the code that works for me](http://blog.dcycle.com/blog/69/drupal-8-site-deployment-module). We'll set the correct site UUID in `mysite_deploy.install` later. Add this to git:

    git add drupal_root/modules/custom
    git commit -am 'added site deployment module'

Now let's tell Drupal where our "deploy" config directory is:

 * Open sites/default/settings.php
 * Find the lines beginning with $config_directories
 * Add `$config_directories['deploy'] = '../deploy';`

Edit: using a config directory name other than 'sync' will [cause an issue Config Split](https://www.drupal.org/node/2916091) at the time of this writing.

We can now perform our first export of our site configuration:

    cd drupal_root
    drush config-export deploy -y

You will now notice that your "deploy" directory is filled with your site's configuration files, and you can add them to git.

    git add .
    git commit -am 'added config files'

Now we need to sync the site UUID from the database to the code, to make sure all subsequent instances of this site have the same UUID. Open deploy/system.site.yml and find UUID property, for example:

    uuid: 03821007-701a-4231-8107-7abac53907b1
    ...

Now add this same value to your site deployment module's `.install` file, for example:

    ...
    function mysite_deploy_install() {
      mysite_deploy_set_uuid('03821007-701a-4231-8107-7abac53907b1');
    ...

Let's create a view! A content type! Position a block!
------------------------------------------------------

To see how to export configuration, create some views and content types, position some blocks, and change the default theme.

Now let's export our changes

    cd drupal_root
    drush config-export deploy -y

Your git repo will be changed accordingly

    cd ..
    git status
    git add .
    git commit -am 'changed theme, blocks, content types, views'

Deploying your Drupal 8 site
----------------------------

At this point you can push your code to a git server, and clone it to a dev server. For testing purposes, we will simply clone it directly

    cd ../
    git clone mysite mysite_destination
    cd mysite_destination/drupal_root
    echo 'create database mysite_destination'|mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/mysite_destination -y

If you visit mysite_destination/drupal_root with a browser, you will see a plain new Drupal 8 site.

Before continuing, we need to open sites/default/settings.php on mysite_destination and add `$config_directories['deploy'] = '../deploy';`, as we did on the source site.

Now let the magic happen. Let's enable our site deployment module (to make sure our instance UUID is synched with our source site), and import our configuration from our "deploy" directory:

    drush en mysite_deploy -y
    drush config-import deploy -y

Now, on your destination site, you will see all your views, content types, block placements, and the default theme.

This deployment technique, which can be combined with generated dummy content, allows one to create new instances very quickly for new developers, testing, demos, continuous integration, and for production.

_Incrementally_ deploying your Drupal 8 site
--------------------------------------------

What about changes you make to the codebase once everything is already deployed. Let's change a view and run:

    cd drupal_root
    drush config-export deploy -y
    cd ..
    git commit -am 'more fields in view'

Let's deploy this now:

    cd ../mysite_destination
    git pull origin master
    cd drupal_root
    drush config-import deploy -y

As you can see, incremental deployments are as easy and standardized as initial deployments, reducing the risk of errors, and allowing incremental deployments to be run automatically by a continuous integration server.

Next steps and conclusion
-------------------------

Some aspects of your site's configuration (what makes your site unique) still can't be exported via the config management system, for example enabling new modules; for that we'll use [update hooks](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) as in Drupal 7. As of this writing Drupal 8 update hooks can't be run with Drush on the command line due to [this issue](https://github.com/drush-ops/drush/issues/47).

Also, although a great GUI exists for importing and exporting configuration, I chose to do it on the command line so that I could easily create a Jenkins continuous integration job to deploy code to dev and run tests on each push.

For Drupal projects developed with a dev-stage-prod continuous integration workflow, the new config management system is a great productivity boost.

<!-- lang: fr -->

Qu'est-ce que le développement piloté par le code, et pourquoi le faire?
---------------------------------------------------

Le développement piloté par le code est la pratique qui consiste à placer tout le développement dans le code. Comment le développement peut-il ne pas être dans le code?, demanderez-vous.

Dans Drupal, ce qui rend votre site unique est souvent de la configuration qui se trouve dans la base de données : le thème actuel, les modules actifs, la configuration propre aux modules, les types de contenu, et ainsi de suite.

Pour les besoins de cet article, notre objectif sera que toute la _configuration_ (le thème actuel, les types de contenu, la configuration propre aux modules, la liste des modules actifs...) soit dans le _code_, et que seul le _contenu_ soit dans la base de données. Cette approche a plusieurs avantages :

 * Comme toute notre configuration est dans le code, nous pouvons l'empaqueter dans un seul module, que nous appellerons un [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module). Une fois activé, ce module devrait fournir un site entièrement fonctionnel, sans aucun contenu.
 * Lorsqu'un module de déploiement de site est combiné à du contenu généré, il devient possible de créer de nouvelles instances d'un site web [sans cloner la base de données](http://blog.dcycle.com/blog/48/do-not-clone-database). Le module `devel_generate` de [Devel](https://www.drupal.org/project/devel) et [Realistic Dummy Content](https://www.drupal.org/project/realistic_dummy_content) peuvent servir à créer du contenu factice réaliste. L'intégration de nouveaux développeurs devient ainsi facile et uniforme.
 * Comme il n'est pas nécessaire de cloner des bases de données non versionnées pour mettre en place de nouveaux environnements, votre serveur d'intégration continue peut créer de nouvelles instances de votre site à partir d'un point de départ connu et fiable, ce qui rend les tests plus robustes.

Le développement piloté par le code pour Drupal 7
------------------------------------

Avant de passer à D8, voyons un flux de travail D7 typique. La technique que j'utilise pour développer dans Drupal 7 est de m'assurer d'avoir une ou plusieurs [features](http://drupal.org/project/features) avec mes types de contenu, mes vues, mes [contextes](http://drupal.org/project/context), et ainsi de suite, ainsi qu'un [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module) qui contient, dans son fichier `.install`, des [hooks de mise à jour](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) qui rétablissent mes features au besoin, activent de nouveaux modules, et définissent par programmation la configuration qui ne peut pas être exportée par features. Ainsi,

 * déployer des sites de façon incrémentielle est aussi simple que d'appeler `drush updb -y` (pour exécuter les nouveaux hooks de mise à jour).
 * déployer un site pour la première fois (ou le redéployer à partir de zéro) exige de créer la base de données, d'activer notre module de déploiement de site (qui [exécute tous nos hooks de mise à jour](http://blog.dcycle.com/blog/43/run-all-update-hooks-install-hook)), et de générer au besoin du contenu factice. Par exemple : `drush si -y && drush en mysite_deploy -y && drush en devel_generate && drush generate-content 50`.

J'utilise cette technique depuis quelques années dans tous mes projets D7 et, dans cet article, j'explorerai comment faire quelque chose de semblable dans D8.

Nouveau dans Drupal 8 : la gestion de configuration
-----------------------------------------

Si, comme moi, vous utilisez [features](http://drupal.org/project/features) exclusivement pour déployer des sites web (plutôt que pour regrouper des fonctionnalités génériques, par exemple une feature « blogue » ou « calendrier » que vous pouvez ajouter à n'importe quel site), la gestion de configuration remplacera features dans D8. Dans D7, [context](https://www.drupal.org/project/context) sert à exporter l'emplacement des blocs vers features, et [strongarm](https://www.drupal.org/project/strongarm) exporte les variables. Dans D8, les variables n'existent plus, et l'emplacement des blocs peut maintenant être exporté. Tous ces modules ne sont donc plus nécessaires.

Ils sont remplacés par le concept de [gestion de configuration](https://www.drupal.org/documentation/administer/config), une API centrale pour importer et exporter la configuration sous forme de fichiers yml.

La gestion de configuration et les UUID de site
---------------------------------------

Dans Drupal 8, [les sites reçoivent maintenant un UUID à l'installation](https://www.drupal.org/node/2133325), et la configuration ne peut être synchronisée qu'entre des sites ayant le même UUID. Cela convient si le site a été cloné à un moment donné d'un environnement à un autre mais, comme mentionné plus haut, nous évitons de cloner la base de données : nous voulons qu'il soit possible d'installer une toute nouvelle instance d'un site à tout moment.

Il nous faut donc un mécanisme pour attribuer le même UUID à toutes les instances de notre site, tout en nous permettant de le réinstaller sans cloner la base de données.

La solution que j'utilise est d'attribuer un UUID de site dans le module de déploiement de site. Dans Drupal 8, le fichier `.module` de mon module de déploiement de site ressemble donc à ceci :

    /**
     * @file
     * site deployment functions
     */
    use Drupal\Core\Extension\InfoParser;

    /**
     * Updates dependencies based on the site deployment's info file.
     *
     * If during the course of development, you add a dependency to your
     * site deployment module's .info file, increment the update hook
     * (see the .install module) and this function will be called, making
     * sure dependencies are enabled.
     */
    function mysite_deploy_update_dependencies() {
      $parser = new InfoParser;
      $info_file = $parser->parse(drupal_get_path('module', 'mysite_deploy') . '/mysite_deploy.info.yml');
      if (isset($info_file['dependencies'])) {
        \Drupal::service('module_installer')->install($info_file['dependencies'], TRUE);
      }
    }

    /**
     * Set the UUID of this website.
     *
     * By default, reinstalling a site will assign it a new random UUID, making
     * it impossible to sync configuration with other instances. This function
     * is called by site deployment module's .install hook.
     *
     * @param $uuid
     *   A uuid string, for example 'e732b460-add4-47a7-8c00-e4dedbb42900'.
     */
    function mysite_deploy_set_uuid($uuid) {
      \Drupal::configFactory() ->getEditable('system.site')
        ->set('uuid', $uuid)
        ->save();
    }

Et le fichier .install du module de déploiement de site ressemble à ceci :

    /**
     * @file
     * site deployment install functions
     */

    /**
     * Implements hook_install().
     */
    function mysite_deploy_install() {
      // This module is designed to be enabled on a brand new instance of
      // Drupal. Settings its uuid here will tell this instance that it is
      // in fact the same site as any other instance. Therefore, all local
      // instances, continuous integration, testing, dev, and production
      // instances of a codebase will have the same uuid, enabling us to
      // sync these instances via the config management system.
      // See also https://www.drupal.org/node/2133325
      mysite_deploy_set_uuid('e732b460-add4-47a7-8c00-e4dedbb42900');
      for ($i = 8001; $i < 9000; $i++) {
        $candidate = 'mysite_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }

    /**
     * Update dependencies and revert features
     */
    function mysite_deploy_update_8003() {
      // If you add a new dependency during your development:
      // (1) add your dependency to your .info file
      // (2) increment the number in this function name (example: change
      //     change 8003 to 8004)
      // (3) now, on each target environment, running drush updb -y
      //     will call the mysite_deploy_update_dependencies() function
      //     which in turn will enable all new dependencies.
      mysite_deploy_update_dependencies();
    }

La seule vraie différence entre un module de déploiement de site pour D7 et pour D8 est donc que la version D8 doit définir un UUID commun à toutes les instances d'un site web (locale, développement, production, test...).

Répertoires de gestion de configuration : active, staging, deploy
-------------------------------------------------------------

Par défaut, deux répertoires peuvent contenir des fichiers yml de gestion de configuration :

 * Le répertoire *active*, qui est toujours vide et inutilisé. Il servait à stocker votre configuration active, et il est encore possible de le faire, mais [je ne sais pas trop comment](https://www.drupal.org/node/2323529). Nous pouvons ignorer ce répertoire pour nos besoins.
 * Le répertoire *staging*, qui peut contenir des fichiers `.yml` à importer dans un site cible. (Pour que cela fonctionne, comme mentionné plus haut, les fichiers `.yml` doivent avoir été générés par un site ayant le même UUID que le site cible, sinon vous obtiendrez un message d'erreur -- dans l'interface graphique, le message est sensé, mais en ligne de commande, vous [obtiendrez le mystérieux « There were errors validating the config synchronization. »](https://github.com/drush-ops/drush/issues/807)).

Je proposerai un flux de travail qui ignore aussi le répertoire staging, pour les raisons suivantes :

 * D'abord, le répertoire staging est placé dans `sites/default/files/`, un répertoire qui contient des données d'utilisateurs et est explicitement ignoré dans le fichier `example.gitignore` de Drupal (ce qui est logique). Dans notre cas, nous voulons que cette information se trouve dans notre répertoire git.
 * Ensuite, mon équipe en est venue à compter beaucoup sur la réinstallation de Drupal et de notre module de déploiement de site lorsque les choses se corrompent localement. Lorsque vous réinstallez Drupal avec `drush si`, le répertoire staging est supprimé; même si nous avions le répertoire staging dans git, nous ne pourrions donc pas exécuter `drush si -y && drush en mysite_deploy -y`, ce que nous ne voulons pas.
 * Enfin, vous voudrez peut-être que votre répertoire de configuration soit à l'extérieur de la racine de Drupal, pour des raisons de sécurité.

Pour toutes ces raisons, nous ajouterons un nouveau répertoire de configuration « deploy » et le mettrons dans notre dépôt git, mais à l'extérieur de la racine de Drupal.

Notre hiérarchie de répertoires ressemblera maintenant à ceci :

    mysite
      .git
      deploy
        README.txt
        ...
      drupal_root
        CHANGELOG.txt
        core
        ...

Vous pouvez aussi avoir votre répertoire deploy dans la racine de Drupal, mais gardez à l'esprit que certains renseignements de configuration sont sensibles et contiennent des adresses courriel et autres. Nous verrons plus loin comment dire à Drupal où trouver votre répertoire « deploy ».

Pour commencer : créer votre instance de Drupal
----------------------------------------------

Commençons. Assurez-vous d'avoir la version 7.x de Drush (compatible avec Drupal 8), et créez votre dépôt git :

    mkdir mysite
    cd mysite
    mkdir deploy
    echo "Contains config meant to be deployed, see http://blog.dcycle.com/blog/68" >> deploy/README.txt
    drush dl drupal-8.0.x
    mv drupal* drupal_root
    cp drupal_root/example.gitignore drupal_root/.gitignore
    git init
    git add .
    git commit -am 'initial commit'

Installons maintenant notre première instance du site :

    cd drupal_root
    echo 'create database mysite'|mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/mysite -y

Créez maintenant un module de déploiement de site : [voici le code qui fonctionne pour moi](http://blog.dcycle.com/blog/69/drupal-8-site-deployment-module). Nous définirons plus tard le bon UUID de site dans `mysite_deploy.install`. Ajoutez ceci à git :

    git add drupal_root/modules/custom
    git commit -am 'added site deployment module'

Disons maintenant à Drupal où se trouve notre répertoire de configuration « deploy » :

 * Ouvrez sites/default/settings.php
 * Trouvez les lignes commençant par $config_directories
 * Ajoutez `$config_directories['deploy'] = '../deploy';`

Mise à jour : utiliser un nom de répertoire de configuration autre que 'sync' [cause un problème avec Config Split](https://www.drupal.org/node/2916091) au moment d'écrire ces lignes.

Nous pouvons maintenant effectuer notre première exportation de la configuration de notre site :

    cd drupal_root
    drush config-export deploy -y

Vous remarquerez maintenant que votre répertoire « deploy » est rempli des fichiers de configuration de votre site, et vous pouvez les ajouter à git.

    git add .
    git commit -am 'added config files'

Nous devons maintenant synchroniser l'UUID du site de la base de données vers le code, pour nous assurer que toutes les instances suivantes de ce site auront le même UUID. Ouvrez deploy/system.site.yml et trouvez la propriété UUID, par exemple :

    uuid: 03821007-701a-4231-8107-7abac53907b1
    ...

Ajoutez maintenant cette même valeur au fichier `.install` de votre module de déploiement de site, par exemple :

    ...
    function mysite_deploy_install() {
      mysite_deploy_set_uuid('03821007-701a-4231-8107-7abac53907b1');
    ...

Créons une vue! Un type de contenu! Plaçons un bloc!
------------------------------------------------------

Pour voir comment exporter la configuration, créez des vues et des types de contenu, placez des blocs, et changez le thème par défaut.

Exportons maintenant nos changements

    cd drupal_root
    drush config-export deploy -y

Votre dépôt git sera changé en conséquence

    cd ..
    git status
    git add .
    git commit -am 'changed theme, blocks, content types, views'

Déployer votre site Drupal 8
----------------------------

À ce stade, vous pouvez pousser votre code vers un serveur git, et le cloner sur un serveur de développement. Pour les besoins du test, nous le clonerons simplement directement

    cd ../
    git clone mysite mysite_destination
    cd mysite_destination/drupal_root
    echo 'create database mysite_destination'|mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/mysite_destination -y

Si vous visitez mysite_destination/drupal_root avec un navigateur, vous verrez un tout nouveau site Drupal 8.

Avant de continuer, nous devons ouvrir sites/default/settings.php dans mysite_destination et ajouter `$config_directories['deploy'] = '../deploy';`, comme nous l'avons fait sur le site source.

Que la magie opère. Activons notre module de déploiement de site (pour nous assurer que l'UUID de notre instance est synchronisé avec celui du site source), et importons notre configuration à partir de notre répertoire « deploy » :

    drush en mysite_deploy -y
    drush config-import deploy -y

Maintenant, sur votre site de destination, vous verrez toutes vos vues, vos types de contenu, l'emplacement de vos blocs et le thème par défaut.

Cette technique de déploiement, qui peut être combinée à du contenu factice généré, permet de créer très rapidement de nouvelles instances pour de nouveaux développeurs, des tests, des démonstrations, l'intégration continue et la production.

Déployer votre site Drupal 8 de façon _incrémentielle_
--------------------------------------------

Et les changements que vous faites au code une fois que tout est déjà déployé? Changeons une vue et exécutons :

    cd drupal_root
    drush config-export deploy -y
    cd ..
    git commit -am 'more fields in view'

Déployons cela maintenant :

    cd ../mysite_destination
    git pull origin master
    cd drupal_root
    drush config-import deploy -y

Comme vous pouvez le voir, les déploiements incrémentiels sont aussi faciles et standardisés que les déploiements initiaux, ce qui réduit le risque d'erreurs et permet à un serveur d'intégration continue de les exécuter automatiquement.

Prochaines étapes et conclusion
-------------------------

Certains aspects de la configuration de votre site (ce qui le rend unique) ne peuvent toujours pas être exportés par le système de gestion de configuration, par exemple l'activation de nouveaux modules; pour cela, nous utiliserons des [hooks de mise à jour](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) comme dans Drupal 7. Au moment d'écrire ces lignes, les hooks de mise à jour de Drupal 8 ne peuvent pas être exécutés avec Drush en ligne de commande en raison de [ce problème](https://github.com/drush-ops/drush/issues/47).

De plus, bien qu'il existe une excellente interface graphique pour importer et exporter la configuration, j'ai choisi de le faire en ligne de commande afin de pouvoir facilement créer une tâche d'intégration continue Jenkins qui déploie le code en développement et exécute des tests à chaque push.

Pour les projets Drupal développés avec un flux de travail d'intégration continue dev-stage-prod, le nouveau système de gestion de configuration est un excellent gain de productivité.
