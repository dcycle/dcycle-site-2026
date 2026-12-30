---
title: settings.php setup when using multiple domains
translated_title: "Configuration de settings.php avec plusieurs domaines"
id: 67
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1408377974
tags:
  - snippet
permalink: /blog/67/settingsphp-setup-when-using-multiple-domains/
redirect_from:
  - /blog/67/
  - /node/67/
---

<!-- lang: en -->

When using multiple domains (one per language), I use [language_domains](https://www.drupal.org/project/language_domains), which requires that _each_ environment be setup as follows (for example):

    $base_url = 'http://fr.mysite.local';  // NO trailing slash!
    /**
     * See https://www.drupal.org/project/language_domains
     */
    $conf['language_domains']['en'] = 'en.mysite.local';
    $conf['language_domains']['fr'] = 'fr.mysite.local';

Normally, we deploy variables with a [site deployment module](/en/blog/44/what-site-deployment-module/), but in this case the variables must have different values for each environment.

<!-- lang: fr -->

Lorsque j'utilise plusieurs domaines (un par langue), j'utilise [language_domains](https://www.drupal.org/project/language_domains), qui exige que _chaque_ environnement soit configuré comme suit (par exemple) :

    $base_url = 'http://fr.mysite.local';  // NO trailing slash!
    /**
     * See https://www.drupal.org/project/language_domains
     */
    $conf['language_domains']['en'] = 'en.mysite.local';
    $conf['language_domains']['fr'] = 'fr.mysite.local';

Normalement, nous déployons les variables avec un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), mais dans ce cas, les variables doivent avoir des valeurs différentes pour chaque environnement.
