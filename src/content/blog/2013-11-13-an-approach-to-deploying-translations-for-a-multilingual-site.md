---
title: An approach to deploying translations for a multilingual site
translated_title: "Une approche pour déployer les traductions d'un site multilingue"
id: 28
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1384365195
tags:
  - blog
  - planet
permalink: /blog/28/approach-deploying-translations-multilingual-site/
redirect_from:
  - /blog/28/
  - /node/28/
---

<!-- lang: en -->

Let's say you are working locally and you need to add a new module to the site. Here is an example with [Login Toboggan](https://drupal.org/project/logintoboggan):

Let's start by downloading the module to our local dev site

    
    drush dl logintoboggan
    

Instead of enabling it outright, we'll want to add it as a dependency to our deploy module, and define a `hook_update_n()` to enable it on existing environments.

    ; in your deploy module's .info file
    dependencies[] = logintoboggan

    /**
     * Enable logintoboggan in our deploy module's .install file
     */
    function mysite_deploy_update_7001() {
      module_enable(array('logintoboggan'));
    }

Deployable module settings need to be in code as well, so we can have the same configuration on all environments (local, development, stage, production). Here is an example with Login Toboggan's user login form on Access Denied:

    /**
     * Set logintoboggan to put login form on 403 pages
     */
    function mysite_deploy_update_7002() {
      variable_set('site_403', 'toboggan/denied');
    }

Make sure the above is also called during initial deployment, in your deployment module's .install file (don't forget: your continuous integration server and new members of the team will need to deploy new environments for your site):

    /**
     * Implements hook_install().
     */
    function mysite_deploy_install() {
      mysite_deploy_update_7002();
    }

Now, you can enjoy this new functionality either on a new site environment by enabling mysite_deploy, or an an existing environment by updating your database:

    drush updb -y

However, if you are running a multilingual site, the newly-added Login Toboggan module will not be translated. I avoid fetching the translations from localize.drupal.org in the update hook, because you can't be sure it will work on all environments (for example, some clients disable internet access on their web servers for security reasons).

Rather, I prefer to download the translations myself and import them from the local repo in the update hook. Here's how:

 * Start by visiting http://localize.drupal.org and finding your project
 * In the export tab, I like to check the Add Suggestions box, so, in the case of strings without "official" translations, at least I have something.
 * Click Export Gettext file, which will save a .po or .po.txt file to your computer, for example, for Login Toboggan in French, the file is logintoboggan-all.fr.po.txt
 * I put this file in my deployment module, for example sites/all/modules/custom/mysite_deploy/translations/ (if you have a .txt extension you can remove it)

Next, import in an install hook

    /**
     * Import translations for Login Toboggan.
     */
    function mysite_deploy_update_7003() {
      _mysite_deploy_import_po('logintoboggan-all.fr.po');
    }
    
    /**
     * Import translation po file
     *
     * @param $filename
     *   A filename in mysite_deploy/translations/
     */
    function _mysite_deploy_import_po($file) {
      try {
        // Figure out the full filepath
        $filepath = DRUPAL_ROOT . '/' . drupal_get_path('module', 'mysite_deploy') . '/translations/' . $file;
        // move the contents of the file to the public stream. I can't get
        // _locale_import_po() to work with the file directly.
        $contents = file_get_contents($filepath);
        // In some cases the destination file might already exist, so I'll create a
        // random name; there probably is a better way of doing this...
        $random = md5($filepath) . rand(1000000000, 9999999999);
        $file = file_save_data($contents, 'public://po-import' . $random . '.po');
        // finally import the file from the public stream.
        _locale_import_po($file, 'fr', LOCALE_IMPORT_OVERWRITE, 'default');
      }
      catch (Exception $e) {
        // don't break the update process for translations.
        drupal_set_message(t('Oops, could not import the translation @f. Other updates will still take place (@r).', array('@f' => $filename, '@r' => $e->getMessage())));
      }
    }

Don't forget to call `mysite_deploy_update_7003()` from `mysite_install()`, to make sure that the translations are available to new deployments as well.

There is room for improvement in the above code, I admit, but I like this approach because it's testable and does not depend on internet access during updates. Also, the same approach can be used to translate your custom modules.

Update: thanks to mikran for implementing [a module](https://www.drupal.org/node/2371049) (for now in sandbox mode) which expands on this idea.

<!-- lang: fr -->

Disons que vous travaillez localement et que vous devez ajouter un nouveau module au site. Voici un exemple avec [Login Toboggan](https://drupal.org/project/logintoboggan) :

Commençons par télécharger le module sur notre site de développement local

    
    drush dl logintoboggan
    

Au lieu de l'activer directement, nous voudrons l'ajouter comme dépendance à notre module de déploiement, et définir un `hook_update_n()` pour l'activer sur les environnements existants.

    ; in your deploy module's .info file
    dependencies[] = logintoboggan

    /**
     * Enable logintoboggan in our deploy module's .install file
     */
    function mysite_deploy_update_7001() {
      module_enable(array('logintoboggan'));
    }

Les paramètres de module déployables doivent aussi être dans le code, afin que nous ayons la même configuration sur tous les environnements (local, développement, préproduction, production). Voici un exemple avec le formulaire de connexion de Login Toboggan sur la page « Access Denied » :

    /**
     * Set logintoboggan to put login form on 403 pages
     */
    function mysite_deploy_update_7002() {
      variable_set('site_403', 'toboggan/denied');
    }

Assurez-vous que ce qui précède est aussi appelé pendant le déploiement initial, dans le fichier .install de votre module de déploiement (n'oubliez pas : votre serveur d'intégration continue et les nouveaux membres de l'équipe devront déployer de nouveaux environnements pour votre site) :

    /**
     * Implements hook_install().
     */
    function mysite_deploy_install() {
      mysite_deploy_update_7002();
    }

Vous pouvez maintenant profiter de cette nouvelle fonctionnalité, soit sur un nouvel environnement en activant mysite_deploy, soit sur un environnement existant en mettant à jour votre base de données :

    drush updb -y

Cependant, si vous gérez un site multilingue, le module Login Toboggan nouvellement ajouté ne sera pas traduit. J'évite de récupérer les traductions de localize.drupal.org dans le hook de mise à jour, parce qu'on ne peut pas être sûr que cela fonctionnera sur tous les environnements (par exemple, certains clients désactivent l'accès à internet sur leurs serveurs web pour des raisons de sécurité).

Je préfère plutôt télécharger les traductions moi-même et les importer à partir du dépôt local dans le hook de mise à jour. Voici comment :

 * Commencez par visiter http://localize.drupal.org et trouver votre projet
 * Dans l'onglet d'exportation, j'aime cocher la case « Add Suggestions » pour avoir au moins quelque chose dans le cas des chaînes sans traduction « officielle ».
 * Cliquez sur « Export Gettext file », ce qui enregistrera un fichier .po ou .po.txt sur votre ordinateur; par exemple, pour Login Toboggan en français, le fichier est logintoboggan-all.fr.po.txt
 * Je mets ce fichier dans mon module de déploiement, par exemple sites/all/modules/custom/mysite_deploy/translations/ (si vous avez une extension .txt, vous pouvez la retirer)

Ensuite, importez-le dans un hook d'installation

    /**
     * Import translations for Login Toboggan.
     */
    function mysite_deploy_update_7003() {
      _mysite_deploy_import_po('logintoboggan-all.fr.po');
    }
    
    /**
     * Import translation po file
     *
     * @param $filename
     *   A filename in mysite_deploy/translations/
     */
    function _mysite_deploy_import_po($file) {
      try {
        // Figure out the full filepath
        $filepath = DRUPAL_ROOT . '/' . drupal_get_path('module', 'mysite_deploy') . '/translations/' . $file;
        // move the contents of the file to the public stream. I can't get
        // _locale_import_po() to work with the file directly.
        $contents = file_get_contents($filepath);
        // In some cases the destination file might already exist, so I'll create a
        // random name; there probably is a better way of doing this...
        $random = md5($filepath) . rand(1000000000, 9999999999);
        $file = file_save_data($contents, 'public://po-import' . $random . '.po');
        // finally import the file from the public stream.
        _locale_import_po($file, 'fr', LOCALE_IMPORT_OVERWRITE, 'default');
      }
      catch (Exception $e) {
        // don't break the update process for translations.
        drupal_set_message(t('Oops, could not import the translation @f. Other updates will still take place (@r).', array('@f' => $filename, '@r' => $e->getMessage())));
      }
    }

N'oubliez pas d'appeler `mysite_deploy_update_7003()` à partir de `mysite_install()`, pour vous assurer que les traductions sont aussi disponibles pour les nouveaux déploiements.

Il y a place à l'amélioration dans le code ci-dessus, je l'admets, mais j'aime cette approche parce qu'elle est testable et ne dépend pas de l'accès à internet pendant les mises à jour. La même approche peut aussi servir à traduire vos modules sur mesure.

Mise à jour : merci à mikran d'avoir implémenté [un module](https://www.drupal.org/node/2371049) (pour l'instant en mode « sandbox ») qui développe cette idée.
