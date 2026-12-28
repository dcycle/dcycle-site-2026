---
title: Continuous integration with Circle CI and Docker for your Drupal project
translated_title: "Intégration continue avec Circle CI et Docker pour votre projet Drupal"
author: admin
id: 92
created: 1424728709
tags:
  - blog
  - planet
permalink: /blog/92/continuous-integration-circle-ci-and-docker-your-drupal-project/
redirect_from:
  - /blog/92/
  - /node/92/
---

<!-- lang: en -->

Continuous integration (CI) is the practice of running a series of checks on every push of your code, to make sure it is always in a potentially deployable state; and to make sure you are alerted as soon as possible if it is not.

Continuous integration and Drupal projects
-----

This blog post is aimed at module maintainers, and we'll look at how to use CI for modules hosted on Drupal.org. I'll use as an example a project I'm maintaining, [Realistic Dummy Content](https://www.drupal.org/project/realistic_dummy_content).

The good news is that Drupal.org has a built-in CI service for hosted modules: to use it, project maintainers need to click on the "Automated Testing" tab of their projects, enable automated testing, and make sure some tests are defined.

Once you have enabled automated testing, every submitted patch will be applied to the code and tested, and the main branches will be tested continually as well.

If you're not sure how to write tests, you can learn by example by looking at the test code of any module which has automated testing enabled.

Limitations of the Drupal.org QA system
-----

The system described above is great, and in this blog post we'll explore how to take it a bit further. Drupal's CI service runs your code on a new Drupal site with PHP 5.3 enabled. We know this by looking at [the log for a test on Realistic Dummy content](https://qa.drupal.org/pifr/test/787598), which contains:

    [13:50:02] Database backend [mysql] loaded.
    ...
    [simpletest.db] =>
    [test.php.version] => 5.3
    ...

For the sake of this article, let's say we want to use SQLite with php 5.5, and we also want to run checks from the [coder](https://www.drupal.org/project/coder) project's `coder_review` module. We can't achieve this within the Drupal.org infrastructure, but it is possible using [Docker](https://www.docker.com), [CircleCI](https://www.docker.com), and [GitHub](https://github.com). Here is how.

Step 1: get a local CoreOS+Docker environment
-----

Let's start by setting up a local development environment on which we can run Docker. Docker is a system which uses Linux containers to run your software and all its dependencies in an isolated environment.

If you need a primer on Docker, check out [Getting Started with Docker on Servers for Hackers (March 20, 2014)](https://serversforhackers.com/getting-started-with-docker/), and [A quick intro to Docker for a Drupal project](http://blog.dcycle.com/blog/91/quick-intro-docker-drupal-project).

Docker works best on CoreOS, which you can install quite easily on any computer using Vagrant and VirtualBox, as explained at [Running CoreOS on Vagrant](https://coreos.com/docs/running-coreos/platforms/vagrant/).

Step 2: Add a Dockerfile to your project
-----

Because, in this example, we want to run tests which require changing things on the server, we'll use the Docker container management system to simulate a Ubuntu machine over which we have complete control.

To see how this works, download the latest dev version of `realistic_dummy_content` to your CoreOS VM, take a look at the included files `./Dockerfile` and `./scripts/test.sh` to see how they are structured, then run the test script:

    ./scripts/test.sh

Without any further configuration, you will see tests run on the desired environment: Ubuntu with the correct version of PHP, SQLite, and coder review. (You can also see the results on CircleCI [on the project's CI dashbaord](https://circleci.com/gh/alberto56/realistic_dummy_content/9) if you unfold the "test" section -- we'll see how to set that up for your project later on).

Setting up Docker for your own project is just a question of copy-pasting a few scripts.

Step 3: Make sure there is a mirror of your project on GitHub
-----

Having test results on your command line is nice, but there is no reason to run them yourself. For that we use continuous integration (CI) servers, which run the tests every time someone commits something to your codebase.

Some of you might be familiar with [Jenkins](https://jenkins-ci.org), which I use myself and which is great, but for open source projects, there are free CI services out there: the two I know of, [CircleCI](https://circleci.com) and [Travis CI](https://travis-ci.org), synchronize with GitHub, not with Drupal.org, so you need a mirror of your project on GitHub.

Note that it is possible, using the tool [HubDrop](http://hubdrop.org), to mirror your project on GitHub, but _it's not on your account_, whereas the CI tools sync only with projects on your own account. My solution has been to add a `./scripts/mirror.sh` script to Realistic Dummy Content, and call it once every ten minutes via a Jenkins job on my personal Jenkins server. If you don't have access to a Jenkins server you can also use a cron job on any server to do this.

The mirror of [Realistic Dummy Content](http://drupal.org/project/realistic_dummy_content) on GitHub is [here](https://github.com/alberto56/realistic_dummy_content).

Step 4: Open a CircleCI account and link it to your GitHub account
-----

As mentioned above, two of the CI tools out there are CircleCI and Travis CI. One of my requirements is that the CI tool integrate well with Docker, because that's my DevOps tool of choice.

As mentioned in [Faster Builds with Container-Based Infrastructure and Docker (Mathias Meyer, Travis CI blog, 17 Dec. 2014)](http://blog.travis-ci.com/2014-12-17-faster-builds-with-container-based-infrastructure/), it seems that Travis CI is moving towards Docker, but it seems that its new infrastructure is _based on Docker_, but does not let you run your own Docker containers.

Circle CI, on the other hand, seems to provide more flexibility with regards to Docker, as explained in the article [Continuous Integration and Delivery with Docker](https://circleci.com/docs/docker) on CircleCI's website.

Although Travis is a great, widely-used tool ([Drush uses it](https://travis-ci.org/drush-ops/drush)), we'll use CircleCI because I found it easier to set up with Docker.

Once you open a CircleCI account and link it to your GitHub account, you will be able to turn on CI for your mirrored project, in my case Realistic Dummy Content.

Step 5: Add a circle.yml file to your project
-----

In order for Circle CI to know what to do with your project, it needs a `circle.yml` file at the root of your project. If you look at the [`circle.yml` file at the root Realistic Dummy Content](http://cgit.drupalcode.org/realistic_dummy_content/tree/circle.yml), it is actually quite simple:

    machine:
      services:
        - docker

    test:
      override:
        - ./scripts/test.sh

That's it! Commit your circle.yml file, and if mirroring with GitHub works correctly, Circle CI will test your build. Debug any errors you may have, and _voilà!_

[Here is the result of a recent Realistic Dummy Content build on CircleCI](https://circleci.com/gh/alberto56/realistic_dummy_content/10): unfold the "test" section to see the complete output: PHP version, SQLite database, coder review...

Conclusion
-----

We have seen how you can easily add Docker support to make sure the tests and checks you run on your code are in a controlled environment, with the extensions you need (one could imagine a module which requires some external system like ApacheSolr installed on the server -- Docker allows this too). This is one concrete application of DevOps: reducing the risk of glitches where "tests pass on my dev machine but not on my CI server".

<!-- lang: fr -->

L'intégration continue (CI) est la pratique qui consiste à exécuter une série de vérifications chaque fois que vous poussez du code, pour s'assurer qu'il est toujours dans un état potentiellement déployable, et que vous êtes averti le plus tôt possible si ce n'est pas le cas.

L'intégration continue et les projets Drupal
-----

Cet article s'adresse aux mainteneurs de modules, et nous verrons comment utiliser la CI pour des modules hébergés sur Drupal.org. J'utiliserai comme exemple un projet que je maintiens, [Realistic Dummy Content](https://www.drupal.org/project/realistic_dummy_content).

La bonne nouvelle est que Drupal.org a un service de CI intégré pour les modules hébergés : pour l'utiliser, les mainteneurs doivent cliquer sur l'onglet « Automated Testing » de leur projet, activer les tests automatisés, et s'assurer que des tests sont définis.

Une fois les tests automatisés activés, chaque correctif soumis sera appliqué au code et testé, et les branches principales seront aussi testées en continu.

Si vous ne savez pas trop comment écrire des tests, vous pouvez apprendre par l'exemple en regardant le code de test de tout module pour lequel les tests automatisés sont activés.

Limites du système d'assurance qualité de Drupal.org
-----

Le système décrit ci-dessus est excellent, et dans cet article nous verrons comment aller un peu plus loin. Le service de CI de Drupal exécute votre code sur un nouveau site Drupal avec PHP 5.3. Nous le savons en regardant [le journal d'un test de Realistic Dummy content](https://qa.drupal.org/pifr/test/787598), qui contient :

    [13:50:02] Database backend [mysql] loaded.
    ...
    [simpletest.db] =>
    [test.php.version] => 5.3
    ...

Pour les besoins de cet article, disons que nous voulons utiliser SQLite avec php 5.5, et que nous voulons aussi exécuter des vérifications du module `coder_review` du projet [coder](https://www.drupal.org/project/coder). Nous ne pouvons pas y arriver avec l'infrastructure de Drupal.org, mais c'est possible avec [Docker](https://www.docker.com), [CircleCI](https://www.docker.com) et [GitHub](https://github.com). Voici comment.

Étape 1 : obtenir un environnement CoreOS+Docker local
-----

Commençons par mettre en place un environnement de développement local où nous pouvons exécuter Docker. Docker est un système qui utilise des conteneurs Linux pour exécuter votre logiciel et toutes ses dépendances dans un environnement isolé.

Si vous avez besoin d'une introduction à Docker, consultez [Getting Started with Docker sur Servers for Hackers (20 mars 2014)](https://serversforhackers.com/getting-started-with-docker/) et [Une brève introduction à Docker pour un projet Drupal](http://blog.dcycle.com/blog/91/quick-intro-docker-drupal-project).

Docker fonctionne mieux sur CoreOS, que vous pouvez installer assez facilement sur n'importe quel ordinateur avec Vagrant et VirtualBox, comme expliqué dans [Running CoreOS on Vagrant](https://coreos.com/docs/running-coreos/platforms/vagrant/).

Étape 2 : ajouter un Dockerfile à votre projet
-----

Comme, dans cet exemple, nous voulons exécuter des tests qui exigent de changer des choses sur le serveur, nous utiliserons le système de gestion de conteneurs Docker pour simuler une machine Ubuntu sur laquelle nous avons un contrôle total.

Pour voir comment cela fonctionne, téléchargez la dernière version de développement de `realistic_dummy_content` sur votre machine virtuelle CoreOS, regardez les fichiers inclus `./Dockerfile` et `./scripts/test.sh` pour voir comment ils sont structurés, puis exécutez le script de test :

    ./scripts/test.sh

Sans autre configuration, vous verrez les tests s'exécuter dans l'environnement voulu : Ubuntu avec la bonne version de PHP, SQLite et coder review. (Vous pouvez aussi voir les résultats sur CircleCI [dans le tableau de bord de CI du projet](https://circleci.com/gh/alberto56/realistic_dummy_content/9) si vous dépliez la section « test » -- nous verrons plus loin comment configurer cela pour votre projet).

Mettre en place Docker pour votre propre projet n'est qu'une question de copier-coller de quelques scripts.

Étape 3 : s'assurer qu'il y a un miroir de votre projet sur GitHub
-----

Avoir des résultats de test en ligne de commande, c'est bien, mais il n'y a pas de raison de les exécuter vous-même. Pour cela, nous utilisons des serveurs d'intégration continue (CI), qui exécutent les tests chaque fois que quelqu'un fait un commit dans votre code.

Certains d'entre vous connaissent peut-être [Jenkins](https://jenkins-ci.org), que j'utilise moi-même et qui est excellent, mais pour les projets à code source ouvert, il existe des services de CI gratuits : les deux que je connais, [CircleCI](https://circleci.com) et [Travis CI](https://travis-ci.org), se synchronisent avec GitHub, pas avec Drupal.org; il vous faut donc un miroir de votre projet sur GitHub.

Notez qu'il est possible, avec l'outil [HubDrop](http://hubdrop.org), d'avoir un miroir de votre projet sur GitHub, mais _il n'est pas dans votre compte_, alors que les outils de CI ne se synchronisent qu'avec les projets de votre propre compte. Ma solution a été d'ajouter un script `./scripts/mirror.sh` à Realistic Dummy Content, et de l'appeler toutes les dix minutes avec une tâche Jenkins sur mon serveur Jenkins personnel. Si vous n'avez pas accès à un serveur Jenkins, vous pouvez aussi utiliser une tâche cron sur n'importe quel serveur.

Le miroir de [Realistic Dummy Content](http://drupal.org/project/realistic_dummy_content) sur GitHub est [ici](https://github.com/alberto56/realistic_dummy_content).

Étape 4 : ouvrir un compte CircleCI et le lier à votre compte GitHub
-----

Comme mentionné plus haut, deux des outils de CI offerts sont CircleCI et Travis CI. Une de mes exigences est que l'outil de CI s'intègre bien à Docker, parce que c'est mon outil DevOps de prédilection.

Comme mentionné dans [Faster Builds with Container-Based Infrastructure and Docker (Mathias Meyer, blogue de Travis CI, 17 déc. 2014)](http://blog.travis-ci.com/2014-12-17-faster-builds-with-container-based-infrastructure/), Travis CI semble se diriger vers Docker, mais il semble que sa nouvelle infrastructure soit _basée sur Docker_ sans vous permettre d'exécuter vos propres conteneurs Docker.

Circle CI, en revanche, semble offrir plus de souplesse quant à Docker, comme l'explique l'article [Continuous Integration and Delivery with Docker](https://circleci.com/docs/docker) sur le site web de CircleCI.

Bien que Travis soit un excellent outil, largement utilisé ([Drush l'utilise](https://travis-ci.org/drush-ops/drush)), nous utiliserons CircleCI parce que je l'ai trouvé plus facile à configurer avec Docker.

Une fois que vous avez ouvert un compte CircleCI et l'avez lié à votre compte GitHub, vous pourrez activer la CI pour le miroir de votre projet, dans mon cas Realistic Dummy Content.

Étape 5 : ajouter un fichier circle.yml à votre projet
-----

Pour que Circle CI sache quoi faire de votre projet, il lui faut un fichier `circle.yml` à la racine de votre projet. Si vous regardez le [fichier `circle.yml` à la racine de Realistic Dummy Content](http://cgit.drupalcode.org/realistic_dummy_content/tree/circle.yml), il est en fait assez simple :

    machine:
      services:
        - docker

    test:
      override:
        - ./scripts/test.sh

C'est tout! Faites un commit de votre fichier circle.yml et, si le miroir sur GitHub fonctionne correctement, Circle CI testera votre construction. Corrigez les erreurs éventuelles, et _voilà!_

[Voici le résultat d'une construction récente de Realistic Dummy Content sur CircleCI](https://circleci.com/gh/alberto56/realistic_dummy_content/10) : dépliez la section « test » pour voir le résultat complet : version de PHP, base de données SQLite, coder review...

Conclusion
-----

Nous avons vu comment ajouter facilement la prise en charge de Docker pour nous assurer que les tests et vérifications exécutés sur votre code se font dans un environnement contrôlé, avec les extensions dont vous avez besoin (on pourrait imaginer un module qui exige qu'un système externe comme ApacheSolr soit installé sur le serveur -- Docker le permet aussi). C'est une application concrète de DevOps : réduire le risque de problèmes où « les tests réussissent sur ma machine de développement mais pas sur mon serveur de CI ».
