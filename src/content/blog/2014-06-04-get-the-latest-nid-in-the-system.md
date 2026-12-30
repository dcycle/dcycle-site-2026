---
title: Get the latest NID in the system
translated_title: "Obtenir le dernier NID du système"
id: 64
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1401889695
tags:
  - snippet
permalink: /blog/64/get-latest-nid-system/
redirect_from:
  - /blog/64/
  - /node/64/
---

<!-- lang: en -->

During tests, I often find myself in need of the latest nid that was created. Here is how to do it:

    return db_query_range("SELECT nid FROM {node} ORDER BY nid DESC", 0, 1)->fetchField();

This will print the nid (3, for example).

<!-- lang: fr -->

Pendant les tests, j'ai souvent besoin du dernier nid créé. Voici comment l'obtenir :

    return db_query_range("SELECT nid FROM {node} ORDER BY nid DESC", 0, 1)->fetchField();

Cela affichera le nid (3, par exemple).
