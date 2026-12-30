---
title:  "Sometimes you really want an infinite redirect: how to create one with mod_rewrite"
translated_title: "Parfois, on veut vraiment une redirection infinie : comment en créer une avec mod_rewrite"
date:   2019-04-01
tags:
  - snippet
id: 2019-04-01
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
permalink: /blog/2019-04-01/simulate-infinite-redirect/
redirect_from:
  - /blog/2019-04-01/
---

<!-- lang: en -->

I recently ran into this issue (link no longer available); to fix it I needed to simulate an infinite redirect. To do so edit the .htaccess file and, right after `RewriteEngine on`, put:

    RewriteRule ^(.*)$ /$1 [R=301,L]

<!-- lang: fr -->

J'ai récemment rencontré ce problème (le lien n'est plus disponible); pour le corriger, j'ai eu besoin de simuler une redirection infinie. Pour ce faire, modifiez le fichier .htaccess et, juste après `RewriteEngine on`, mettez :

    RewriteRule ^(.*)$ /$1 [R=301,L]
