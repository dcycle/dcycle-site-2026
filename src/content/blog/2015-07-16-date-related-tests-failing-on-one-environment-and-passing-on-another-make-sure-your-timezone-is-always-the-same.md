---
title: Date-related tests failing on one environment and passing on another? Make
  sure your timezone is always the same
translated_title: "Des tests liés aux dates échouent dans un environnement et réussissent dans un autre? Assurez-vous que votre fuseau horaire est toujours le même"
id: 98
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1437063892
tags:
  - blog
permalink: /blog/98/date-related-tests-failing-one-environment-and-passing-another-make-sure-your-timezone/
redirect_from:
  - /blog/98/
  - /node/98/
---

<!-- lang: en -->

PHPUnit tests, or Drupal simpletests, are sometimes used to make sure your functions calculating date and times work correctly.

I recently had a failure on my continuous integration server where a year was one day more than it was supposed to be. On this environment, I was using PHPUnit directly on the server, not on a Vagrant VM or Docker container.

The problem turned out to be that the timezone setting was different on that environment.

Here is how to check and change the timezone settings in php.ini:

(1) start by locating your `php.ini` file:

    php --ini|grep Loaded
    Loaded Configuration File:         /etc/php.ini

In this case it's `/etc/php.ini`.

(2) figure out which timezone is being used:

    cat /etc/php.ini|grep timezone
    ; Defines the default timezone used by the date functions
    ; http://www.php.net/manual/en/datetime.configuration.php#ini.date.timezone
    date.timezone = UTC

In this case it's UTC. Note that the date.timezone line should not have a semi-colon (`;`) in front of it -- that's a comment, and in that case PHP will complain when you run time-related tests.

(3) do the above on all your environments, and if one is different from the others, change it to reflect the value on your production environment.

Of course, ideally you will have a "test" version of your production container or VM which contains PHPUnit or whatever testing tools you need, so you won't have different environments.

<!-- lang: fr -->

Les tests PHPUnit, ou les simpletests de Drupal, servent parfois à s'assurer que vos fonctions de calcul de dates et d'heures fonctionnent correctement.

J'ai récemment eu un échec sur mon serveur d'intégration continue, où une année comptait un jour de plus que prévu. Dans cet environnement, j'utilisais PHPUnit directement sur le serveur, et non dans une machine virtuelle Vagrant ou un conteneur Docker.

Le problème était en fait que le réglage du fuseau horaire était différent dans cet environnement.

Voici comment vérifier et changer les réglages de fuseau horaire dans php.ini :

(1) commencez par localiser votre fichier `php.ini` :

    php --ini|grep Loaded
    Loaded Configuration File:         /etc/php.ini

Dans ce cas, c'est `/etc/php.ini`.

(2) déterminez quel fuseau horaire est utilisé :

    cat /etc/php.ini|grep timezone
    ; Defines the default timezone used by the date functions
    ; http://www.php.net/manual/en/datetime.configuration.php#ini.date.timezone
    date.timezone = UTC

Dans ce cas, c'est UTC. Notez que la ligne date.timezone ne devrait pas avoir de point-virgule (`;`) devant elle -- c'est un commentaire, et dans ce cas PHP se plaindra lorsque vous exécuterez des tests liés au temps.

(3) faites ce qui précède dans tous vos environnements et, si l'un d'eux diffère des autres, changez-le pour refléter la valeur de votre environnement de production.

Bien sûr, idéalement, vous aurez une version de « test » de votre conteneur ou de votre machine virtuelle de production, qui contient PHPUnit ou tout autre outil de test dont vous avez besoin; vous n'aurez donc pas d'environnements différents.
