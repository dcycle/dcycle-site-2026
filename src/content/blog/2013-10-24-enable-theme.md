---
title: Enable theme
translated_title: "Activer un thème"
id: 31
image: patent-us1700840a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1382646771
tags:
  - snippet
permalink: /blog/enable-theme/
redirect_from:
  - /blog/31/
  - /node/31/
---

<!-- lang: en -->

    <?php
    theme_enable(array('mytheme'));
    variable_set('theme_default', 'mytheme');

and for the test

    <?php
    $this->drupalGet('/');
    $this->assertRaw('themes/mytheme');

<!-- lang: fr -->

    <?php
    theme_enable(array('mytheme'));
    variable_set('theme_default', 'mytheme');

et pour le test

    <?php
    $this->drupalGet('/');
    $this->assertRaw('themes/mytheme');
