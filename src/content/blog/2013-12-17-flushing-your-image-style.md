---
title: Flushing your image style
translated_title: "Vider vos styles d'image"
id: 47
created: 1387303332
tags:
  - snippet
permalink: /blog/47/flushing-your-image-style/
redirect_from:
  - /blog/47/
  - /node/47/
---

<!-- lang: en -->

Once in a while you will change your image styles, and deploy them, but even after clearing caches they won't change. In your [site deployment module](http://blog.dcycle.com/node/44)'s `hook_update_N()`, you can add something like:

    image_style_flush(image_style_load('myimagestyle'));

<!-- lang: fr -->

De temps à autre, vous changerez vos styles d'image et les déploierez, mais même après avoir vidé les caches, ils ne changeront pas. Dans le `hook_update_N()` de votre [module de déploiement de site](http://blog.dcycle.com/node/44), vous pouvez ajouter quelque chose comme :

    image_style_flush(image_style_load('myimagestyle'));
