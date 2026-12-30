---
title: Git diff of last two commits
translated_title: "Git diff des deux derniers commits"
id: 39
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1384529957
permalink: /blog/39/git-diff-last-two-commits/
redirect_from:
  - /blog/39/
  - /node/39/
---

<!-- lang: en -->

The following command can be useful in your Jenkins server if you want to display between the latest build and the one before it:

    git log -p -n1

This will display, as a patch, what the latest change was.

<!-- lang: fr -->

La commande suivante peut être utile dans votre serveur Jenkins si vous voulez afficher la différence entre le dernier build et le précédent :

    git log -p -n1

Ceci affichera, sous forme de correctif (patch), le dernier changement.
