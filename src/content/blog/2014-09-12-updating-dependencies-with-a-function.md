---
title: Updating dependencies with a function
translated_title: "Mettre à jour les dépendances avec une fonction"
id: 70
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1410557236
tags:
  - snippet
permalink: /blog/70/updating-dependencies-function/
redirect_from:
  - /blog/70/
  - /node/70/
---

<!-- lang: en -->

I used to add `module_enable(array('whatever'))` in an update hook every time I'd want add a dependency. The problem is every call to module_enable() is very, very long.

Now, I add this function to my site deployment module and call it from an update hook. Every time something changes, I just change the number in my hook name.

    /**
     * Update dependencies and disable unwanted modules.
     *
     * Prepend with an underscore (_) to avoid confusion with hook_update_dependencies().
     *
     * See http://blog.dcycle.com/blog/70/updating-dependencies-function
     */
    function _mysite_deploy_update_dependencies() {
      $info_file = drupal_parse_info_file(drupal_get_path('module', 'mysite_deploy') . '/mysite_deploy.info');
      if (isset($info_file['dependencies'])) {
        module_enable($info_file['dependencies']);
      }
      if (isset($info_file['to_disable'])) {
        module_disable($info_file['to_disable']);
        drupal_uninstall_modules($info_file['to_disable']);
      }
    }

My [site deployment module](/en/blog/44/what-site-deployment-module/)'s install file might contain something like:

    mysite_deploy_update_7123() {
      _mysite_deploy_update_dependencies();
      features_revert();
    }

When I change something in a feature, or add/remove dependencies, I just change 7123 to 7124, like this:

    mysite_deploy_update_7124() {
      _mysite_deploy_update_dependencies();
      features_revert();
    }

Now, all environments can just use `drush updb -y` to update features and dependencies.

<!-- lang: fr -->

J'ajoutais auparavant `module_enable(array('whatever'))` dans un hook de mise à jour chaque fois que je voulais ajouter une dépendance. Le problème est que chaque appel à module_enable() est très, très long.

Maintenant, j'ajoute cette fonction à mon module de déploiement de site et je l'appelle à partir d'un hook de mise à jour. Chaque fois que quelque chose change, je ne fais que changer le numéro dans le nom de mon hook.

    /**
     * Update dependencies and disable unwanted modules.
     *
     * Prepend with an underscore (_) to avoid confusion with hook_update_dependencies().
     *
     * See http://blog.dcycle.com/blog/70/updating-dependencies-function
     */
    function _mysite_deploy_update_dependencies() {
      $info_file = drupal_parse_info_file(drupal_get_path('module', 'mysite_deploy') . '/mysite_deploy.info');
      if (isset($info_file['dependencies'])) {
        module_enable($info_file['dependencies']);
      }
      if (isset($info_file['to_disable'])) {
        module_disable($info_file['to_disable']);
        drupal_uninstall_modules($info_file['to_disable']);
      }
    }

Le fichier install de mon [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) pourrait contenir quelque chose comme :

    mysite_deploy_update_7123() {
      _mysite_deploy_update_dependencies();
      features_revert();
    }

Lorsque je change quelque chose dans une feature, ou que j'ajoute ou retire des dépendances, je ne fais que changer 7123 pour 7124, comme ceci :

    mysite_deploy_update_7124() {
      _mysite_deploy_update_dependencies();
      features_revert();
    }

Tous les environnements peuvent maintenant simplement utiliser `drush updb -y` pour mettre à jour les features et les dépendances.
