---
title: Setting up Gerrit on CentOS for evaluation
translated_title: "Installer Gerrit sur CentOS pour l'évaluer"
author: admin
id: 82
created: 1417556376
tags:
  - blog
permalink: /blog/82/setting-gerrit-centos-evaluation/
redirect_from:
  - /blog/82/
  - /node/82/
---

<!-- lang: en -->

[Gerrit](https://code.google.com/p/gerrit/) is a free open-source code review platform created by Google. Here is how to set up a quick, insecure version of Gerrit for evaluation.

You might also be interested in [Phabricator](http://phabricator.org) ([installing](http://blog.dcycle.com/blog/79), [linking with git](http://blog.dcycle.com/blog/80), and [reviewing code](http://blog.dcycle.com/blog/81)), another product which I am also evaluating for code review.

Step 1: get a new server
------------------------

I do not recommend installing this on an existing server or alongside other software. Start with a new CentOS 6.x server with 1 Gb of RAM (I used [Digital Ocean](https://www.digitalocean.com/)). Note your server IP address (1.2.3.4).

Step 2: set up a subdomain to point to your server
--------------------------------------------------

Using your domain management system (I use [AlternC](http://alternc.org) hosted at [Koumbit](https://www.koumbit.org)), create a new subdomain (gerrit.example.com) which points to 1.2.3.4.

Step 3: Create a directory for storing git repos
------------------------------------------------

Because this server is for evaluation purposes, we will run as root. Do not do this if you decide to use Gerrit for production. We need to create a directory to store our git repos:

    mkdir /root/git

Step 4: Download Java, Git and Gerrit
-----------------------

Start by finding the path the latest Gerrit war using a web search. In our case we will use http://gerrit-releases.storage.googleapis.com/gerrit-2.9.2.war

    cd /tmp
    sudo yum install wget
    sudo yum install git
    sudo yum install java-1.7.0-openjdk
    wget http://gerrit-releases.storage.googleapis.com/gerrit-2.9.2.war

Now run the following command and give the default replies for all questions *except* the Git repo location, which, instead of "git", should be "/root/git".

    sudo java -jar gerrit*.war init -d /srv/gerrit

Step 5: Start the Gerrit daemon
-------------------------------

    /srv/gerrit/bin/gerrit.sh start

Now you can visit gerrit.example.com:8080 and you will see the Gerrit dashboard!

Next step
--------

 * [Set up Gerrit with a git repo](http://blog.dcycle.com/blog/84/setting-gerrit-git-repo)

Next step
----

 * [Reviewing a code change with Gerrit](http://blog.dcycle.com/blog/85/using-gerrit-review-change-your-code)

Resources
---------

 * [Notes on setting up Gerrit on CentOS](http://readystate4.com/2011/06/23/notes-on-setting-up-gerrit-code-review-on-centos/)

<!-- lang: fr -->

[Gerrit](https://code.google.com/p/gerrit/) est une plateforme de révision de code gratuite et à code source ouvert, créée par Google. Voici comment mettre en place rapidement une version non sécurisée de Gerrit pour l'évaluer.

Vous pourriez aussi être intéressé par [Phabricator](http://phabricator.org) ([l'installer](http://blog.dcycle.com/blog/79), [le lier à git](http://blog.dcycle.com/blog/80) et [réviser du code](http://blog.dcycle.com/blog/81)), un autre produit que j'évalue également pour la révision de code.

Étape 1 : obtenir un nouveau serveur
------------------------

Je ne recommande pas d'installer ceci sur un serveur existant ou à côté d'autres logiciels. Partez d'un nouveau serveur CentOS 6.x avec 1 Go de mémoire vive (j'ai utilisé [Digital Ocean](https://www.digitalocean.com/)). Notez l'adresse IP de votre serveur (1.2.3.4).

Étape 2 : configurer un sous-domaine qui pointe vers votre serveur
--------------------------------------------------

Avec votre système de gestion de domaines (j'utilise [AlternC](http://alternc.org), hébergé chez [Koumbit](https://www.koumbit.org)), créez un nouveau sous-domaine (gerrit.example.com) qui pointe vers 1.2.3.4.

Étape 3 : créer un répertoire pour stocker les dépôts git
------------------------------------------------

Comme ce serveur sert à l'évaluation, nous exécuterons tout en tant que root. Ne le faites pas si vous décidez d'utiliser Gerrit en production. Nous devons créer un répertoire pour stocker nos dépôts git :

    mkdir /root/git

Étape 4 : télécharger Java, Git et Gerrit
-----------------------

Commencez par trouver le chemin du plus récent war de Gerrit avec une recherche sur le web. Dans notre cas, nous utiliserons http://gerrit-releases.storage.googleapis.com/gerrit-2.9.2.war

    cd /tmp
    sudo yum install wget
    sudo yum install git
    sudo yum install java-1.7.0-openjdk
    wget http://gerrit-releases.storage.googleapis.com/gerrit-2.9.2.war

Exécutez maintenant la commande suivante et donnez les réponses par défaut à toutes les questions, *sauf* pour l'emplacement des dépôts Git, qui, au lieu de « git », devrait être « /root/git ».

    sudo java -jar gerrit*.war init -d /srv/gerrit

Étape 5 : démarrer le démon Gerrit
-------------------------------

    /srv/gerrit/bin/gerrit.sh start

Vous pouvez maintenant visiter gerrit.example.com:8080 et vous verrez le tableau de bord de Gerrit!

Prochaine étape
--------

 * [Configurer Gerrit avec un dépôt git](http://blog.dcycle.com/blog/84/setting-gerrit-git-repo)

Prochaine étape
----

 * [Réviser un changement de code avec Gerrit](http://blog.dcycle.com/blog/85/using-gerrit-review-change-your-code)

Ressources
---------

 * [Notes on setting up Gerrit on CentOS](http://readystate4.com/2011/06/23/notes-on-setting-up-gerrit-code-review-on-centos/)
