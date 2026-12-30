---
title: Multiple git remotes, the --depth parameter and repo size
translated_title: "Plusieurs dépôts git distants, le paramètre --depth et la taille du dépôt"
id: 87
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1421767863
tags:
  - blog
  - planet
permalink: /blog/87/multiple-git-remotes-depth-parameter-and-repo-size/
redirect_from:
  - /blog/87/
  - /node/87/
---

<!-- lang: en -->

When building a Drupal 7 site, one oft-used technique is to keep the entire Drupal root under git (for Drupal 8 sites, I favor [having the Drupal root one level up](/en/blog/68/approach-code-driven-development-drupal-8/)).

Starting a new project can be done by downloading an unversioned copy of D7, and initializing a git repo, like this:

Approach #1
-----------

    drush dl
    cd drupal*
    git init
    git add .
    git commit -am 'initial project commit'
    git remote add origin ssh://me@mygit.example.com/myproject

Another trick I learned from my colleagues at the Linux Foundation is to get Drupal via git and have two origins, like this:

Approach #2
-----------

    git clone --branch 7.x http://git.drupal.org/project/drupal.git drupal
    cd drupal
    git remote rename origin drupal
    git remote add origin ssh://me@mygit.example.com/myproject

This second approach lets you push changes to your own repo, and pull changes from the Drupal git repo. This has the advantage of keeping track of Drupal project commits, and your own project commits, in a unified git history.

    git push origin 7.x
    git pull drupal 7.x

If you are tight for space though, there might be one inconvenience: Approach #2 keeps track of the _entire Drupal 7.x commit history_, for example we are now tracking in our own repo commit e829881 by natrak, on June 2, 2000:

    git log |grep e829881 --after-context=4
    commit e8298816587f79e090cb6e78ea17b00fae705deb
    Author: natrak <>
    Date:   Fri Jun 2 18:43:11 2000 +0000

        CVS drives me nuts *G*

All of this information takes disk space: Approach #2 takes 156Mb, vs. 23Mb for approach #1. This may add up if you are working on several projects, and especially if for each project you have several environments for feature branches. If you have a continuous integration server tracking multiple projects and spawning new environments for each feature branch, several gigs of disk space can be used.

If you want to streamline the size of your git repos, you might want to try the `--depth` option of git clone, like this:

Approach #3
-----

    git clone --branch 7.x --depth 1 http://git.drupal.org/project/drupal.git drupal
    cd drupal
    git remote rename origin drupal
    git remote add origin ssh://me@mygit.example.com/myproject

Adding the `--depth` parameter here reduces the initial size of your repo to 18Mb in my test, which interestingly is even less than approach #1. Even though your repo is now linked to the Drupal git repo, by running `git log` you will see that the entire history is not being stored.

<!-- lang: fr -->

Lorsqu'on construit un site Drupal 7, une technique souvent utilisée consiste à garder toute la racine de Drupal sous git (pour les sites Drupal 8, je préfère [avoir la racine de Drupal un niveau plus haut](/fr/blogue/68/approach-code-driven-development-drupal-8/)).

On peut commencer un nouveau projet en téléchargeant une copie non versionnée de D7 et en initialisant un dépôt git, comme ceci :

Approche no 1
-----------

    drush dl
    cd drupal*
    git init
    git add .
    git commit -am 'initial project commit'
    git remote add origin ssh://me@mygit.example.com/myproject

Une autre astuce, que j'ai apprise de mes collègues de la Linux Foundation, est d'obtenir Drupal avec git et d'avoir deux origines, comme ceci :

Approche no 2
-----------

    git clone --branch 7.x http://git.drupal.org/project/drupal.git drupal
    cd drupal
    git remote rename origin drupal
    git remote add origin ssh://me@mygit.example.com/myproject

Cette deuxième approche vous permet de pousser des changements vers votre propre dépôt, et de tirer des changements du dépôt git de Drupal. Elle a l'avantage de garder la trace des commits du projet Drupal et de ceux de votre propre projet dans un historique git unifié.

    git push origin 7.x
    git pull drupal 7.x

Si vous manquez d'espace, toutefois, il peut y avoir un inconvénient : l'approche no 2 garde la trace de _tout l'historique des commits de Drupal 7.x_; par exemple, nous suivons maintenant dans notre propre dépôt le commit e829881 de natrak, du 2 juin 2000 :

    git log |grep e829881 --after-context=4
    commit e8298816587f79e090cb6e78ea17b00fae705deb
    Author: natrak <>
    Date:   Fri Jun 2 18:43:11 2000 +0000

        CVS drives me nuts *G*

Toute cette information prend de l'espace disque : l'approche no 2 prend 156 Mo, contre 23 Mo pour l'approche no 1. Cela peut s'accumuler si vous travaillez sur plusieurs projets, et surtout si, pour chaque projet, vous avez plusieurs environnements pour des branches de fonctionnalité. Si vous avez un serveur d'intégration continue qui suit plusieurs projets et crée de nouveaux environnements pour chaque branche de fonctionnalité, plusieurs gigaoctets d'espace disque peuvent être utilisés.

Si vous voulez réduire la taille de vos dépôts git, vous pourriez essayer l'option `--depth` de git clone, comme ceci :

Approche no 3
-----

    git clone --branch 7.x --depth 1 http://git.drupal.org/project/drupal.git drupal
    cd drupal
    git remote rename origin drupal
    git remote add origin ssh://me@mygit.example.com/myproject

Ajouter ici le paramètre `--depth` réduit la taille initiale de votre dépôt à 18 Mo dans mon test, ce qui, fait intéressant, est encore moins que l'approche no 1. Même si votre dépôt est maintenant lié au dépôt git de Drupal, en exécutant `git log` vous verrez que l'historique complet n'est pas stocké.
