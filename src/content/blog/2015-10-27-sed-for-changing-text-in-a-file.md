---
title: sed for changing text in a file
translated_title: "sed pour changer du texte dans un fichier"
id: 103
image: patent-us34363a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1445957303
permalink: /blog/103/sed-changing-text-file/
redirect_from:
  - /blog/103/
  - /node/103/
---

<!-- lang: en -->

    $ echo hello > world
    $ cat world
    hello
    $ sed -i.bak 's/$/ world/g' world
    $ cat world
    hello world

<!-- lang: fr -->

    $ echo hello > world
    $ cat world
    hello
    $ sed -i.bak 's/$/ world/g' world
    $ cat world
    hello world
