---
title: Use admin menu instead of the toolbar
translated_title: "Utiliser admin menu au lieu de la barre d'outils"
id: 41
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1384547253
tags:
  - snippet
permalink: /blog/41/use-admin-menu-instead-toolbar/
redirect_from:
  - /blog/41/
  - /node/41/
---

<!-- lang: en -->

I do this on all projects I inherit: change the default toolbar to [admin_menu](https://drupal.org/project/admin_menu)'s admin_menu_toolbar. Add this code to your deployment module's .install file, change mymodule for your deployment module's name, and use a sequential update number:


    /**
     * Better menu
     */
    function mymodule_deploy_update_7004() {
      // make sure admin_menu has been downloaded and added to your git repo, or this will fail.
      module_enable(array('admin_menu_toolbar'));
      module_disable(array('toolbar'));
    }

<!-- lang: fr -->

Je fais ceci sur tous les projets dont j'hérite : remplacer la barre d'outils par défaut par admin_menu_toolbar, de [admin_menu](https://drupal.org/project/admin_menu). Ajoutez ce code au fichier .install de votre module de déploiement, remplacez mymodule par le nom de votre module de déploiement, et utilisez un numéro de mise à jour séquentiel :


    /**
     * Better menu
     */
    function mymodule_deploy_update_7004() {
      // make sure admin_menu has been downloaded and added to your git repo, or this will fail.
      module_enable(array('admin_menu_toolbar'));
      module_disable(array('toolbar'));
    }
