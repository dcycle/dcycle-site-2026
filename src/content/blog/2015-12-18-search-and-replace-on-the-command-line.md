---
title: Search and replace on the command line
translated_title: "Rechercher et remplacer en ligne de commande"
id: 106
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1450450271
tags:
  - snippet
permalink: /blog/106/search-and-replace-command-line/
redirect_from:
  - /blog/106/
  - /node/106/
---

<!-- lang: en -->

    echo "THIS IS A STRING TO REPLACE" >> file.txt
    sed -i.bak "s/STRING TO REPLACE/REPLACED STRING/g" file.txt
    rm file.txt.bak
    cat file.txt
    # THIS IS A REPLACED STRING

<!-- lang: fr -->

    echo "THIS IS A STRING TO REPLACE" >> file.txt
    sed -i.bak "s/STRING TO REPLACE/REPLACED STRING/g" file.txt
    rm file.txt.bak
    cat file.txt
    # THIS IS A REPLACED STRING
