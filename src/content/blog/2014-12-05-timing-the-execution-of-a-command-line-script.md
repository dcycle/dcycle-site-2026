---
title: Timing the execution of a command-line script
translated_title: "Mesurer le temps d'exécution d'un script en ligne de commande"
id: 86
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1417789636
tags:
  - snippet
permalink: /blog/86/timing-execution-command-line-script/
redirect_from:
  - /blog/86/
  - /node/86/
---

<!-- lang: en -->

I often find myself wanting to know how long something takes on the command line, here is one way of doing it:

    START=$(date +%s)
    # do somehing
    echo "Completed in $(echo $(date +%s)-$START|bc) seconds"

In some cases the `bc` command is unavailable. For example, CoreOS does not ship with `bc`. The following is better suited to those situations:

    START=$(date +%s)
    # do something
    SECONDS=`expr $(date +%s) - $START`
    echo "Completed in $SECONDS seconds"

<!-- lang: fr -->

Je veux souvent savoir combien de temps prend une opération en ligne de commande; voici une façon de faire :

    START=$(date +%s)
    # do somehing
    echo "Completed in $(echo $(date +%s)-$START|bc) seconds"

Dans certains cas, la commande `bc` n'est pas disponible. Par exemple, CoreOS n'est pas livré avec `bc`. Ce qui suit convient mieux à ces situations :

    START=$(date +%s)
    # do something
    SECONDS=`expr $(date +%s) - $START`
    echo "Completed in $SECONDS seconds"
