---
title: Deploying language negociation settings
translated_title: "Déployer les paramètres de négociation de langue"
id: 60
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1399037721
tags:
  - snippet
permalink: /blog/60/deploying-language-negociation-settings/
redirect_from:
  - /blog/60/
  - /node/60/
---

<!-- lang: en -->

If you need to deploy language negociation settings, you can add something like this to your [site deployment module](/en/blog/44/what-site-deployment-module/).

    /**
     * Set URL language negociation
     */
    function mysite_deploy_update_7045() {
      // see https://drupal.org/comment/8476803#comment-8476803
      // see http://blog.dcycle.com/blog/60
      $negotation = array(
        LOCALE_LANGUAGE_NEGOTIATION_URL => 1,
        LANGUAGE_NEGOTIATION_DEFAULT => 5,
      );
      // see https://drupal.org/node/1721410
      include_once DRUPAL_ROOT . '/includes/language.inc';
      language_negotiation_set(LANGUAGE_TYPE_INTERFACE, $negotation);
    }

<!-- lang: fr -->

Si vous devez déployer des paramètres de négociation de langue, vous pouvez ajouter quelque chose comme ceci à votre [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/).

    /**
     * Set URL language negociation
     */
    function mysite_deploy_update_7045() {
      // see https://drupal.org/comment/8476803#comment-8476803
      // see http://blog.dcycle.com/blog/60
      $negotation = array(
        LOCALE_LANGUAGE_NEGOTIATION_URL => 1,
        LANGUAGE_NEGOTIATION_DEFAULT => 5,
      );
      // see https://drupal.org/node/1721410
      include_once DRUPAL_ROOT . '/includes/language.inc';
      language_negotiation_set(LANGUAGE_TYPE_INTERFACE, $negotation);
    }
