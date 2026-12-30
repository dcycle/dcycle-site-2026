---
title:  "Docker PHP on the M1 chip, example with Static Analysis on Drupal: 9 times faster"
translated_title: "PHP sur Docker avec la puce M1, exemple d'analyse statique sur Drupal : 9 fois plus rapide"
id: 2021-11-17
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
  - planet
permalink: /blog/2021-11-17/m1-docker-php-speed-test/
redirect_from:
  - /blog/2021-11-17/
  - /node/2021-11-17/
---

<!-- lang: en -->

In 2020, Apple unveiled a new chip, M1, which uses a different architecture than the Intel chips widely used in servers and laptops.

Docker calls the intel architecture "linux/amd64", and the M1 architecture "linux/arm64" (can also be linux/arm64/v7, linux/arm64/v8, etc.).

We will attempt to look at a speed test for a typical Dockerized PHP processs.

Our test
-----

I have used a [Dockerized version of PHPStan for Drupal](https://github.com/dcycle/docker-phpstan-drupal) that I am maintaining, in order to run the tests.

The goal of this project is to perform static analysis of PHP code, making sure it has an internal logic, without actually running the code (I think of it as a lazy person's automated testing).

I use Jenkins to rebuild this Docker image weekly to make sure it is always up-to-date. My Jenkins job uses the DigitalOcean API to create a new virtual machine, then uses the technique described by Artur Klauser in his article [Building Multi-Architecture Docker Images With Buildx, Artur Klauser, Medium, Jan 18, 2020](https://medium.com/@artur.klauser/building-multi-architecture-docker-images-with-buildx-27d80f7e2408) to create a multi-architecture image. [I have also created a GitHub project which helps set this up on the VM](https://github.com/dcycle/prepare-docker-buildx).

The image is available on the [Docker Hub](https://hub.docker.com/r/dcycle/phpstan-drupal/tags?page=1&ordering=last_updated).

On a weekly basis, I push a tag 4 which is always the latest version, I also push a tag with the day's date and time, for example:

* the tag "4.2021-10-21-20-15-31-UTC" only has the linux/amd64 architecture
* the tag "4.2021-11-17-13-45-26-UTC" has both linux/amd64 and linux/arm64.

Our test consists of running the static analysis agains the _node_ module, part of the Drupal project.

We have run our tests on the latest version of Docker Desktop:

* on a mid-2014 dual-core Intel i7 chip Macbook Pro;
* and on a 2021 M1 Max MacBook Pro.

In both cases, we allocated 10 Gb RAM to Docker; for our Intel mac, we allocate 2 CPUs; and on M1 we allocated 5 CPUs.

Results using emulation
-----

We will start by using a Docker image built only for the linux/amd64 architecture, forcing our M1 Mac to use emulation:

    docker pull dcycle/phpstan-drupal:4.2021-10-21-20-15-31-UTC
    time docker run --rm dcycle/phpstan-drupal:4.2021-10-21-20-15-31-UTC /var/www/html/core/modules/node --memory-limit=-1

On our 2014 Intel Macbook, we get 1:27.258; and on M1, we get 1:25.16, not a speed increase you'd write to your mother about (not that she'd understand if you did).

In this case M1 warns us:

    WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform was requested

(For these tests, we're not interested in the actual static analysis test results, although there are some interesting tidbits in there; you can see you this can be useful for your own projects.)

Results with a native ARM image
-----

Recall that the tag "4.2021-11-17-13-45-26-UTC" was optimized for both Intel and M1 chips.

    docker pull dcycle/phpstan-drupal:4.2021-11-17-13-45-26-UTC
    time docker run --rm dcycle/phpstan-drupal:4.2021-11-17-13-45-26-UTC /var/www/html/core/modules/node --memory-limit=-1

Now we have a more eyebrow-rising speed increase: **9.782 seconds for the M1**. Unsurprisingly, the above has very little variation on the Intel chip.

Conclusion
-----

If you're using PHP Docker images in emulation module, there is virtually no speed increase between a 2014 Intel-based Macbook Pro and and a M1 Max-based Macbook Pro.

However, if you invest in using M1-optimized images, [like I did with my PHPStan Drupal image](https://github.com/dcycle/docker-phpstan-drupal/commit/70324881392f34d24f7f8620e7f2cc72f424e1ee), you can reap very interesting speed increases for your PHP, and other, Docker jobs.

<!-- lang: fr -->

En 2020, Apple a dévoilé une nouvelle puce, M1, dont l'architecture diffère de celle des puces Intel largement utilisées dans les serveurs et les ordinateurs portables.

Docker appelle l'architecture intel « linux/amd64 », et l'architecture M1 « linux/arm64 » (il peut aussi s'agir de linux/arm64/v7, linux/arm64/v8, etc.).

Nous tenterons un test de vitesse pour un processus PHP typique dans Docker.

Notre test
-----

J'ai utilisé une [version Docker de PHPStan pour Drupal](https://github.com/dcycle/docker-phpstan-drupal), que je maintiens, pour exécuter les tests.

Le but de ce projet est d'effectuer une analyse statique du code PHP, pour s'assurer qu'il a une logique interne, sans réellement exécuter le code (je vois cela comme les tests automatisés du paresseux).

J'utilise Jenkins pour reconstruire cette image Docker chaque semaine et m'assurer qu'elle est toujours à jour. Ma tâche Jenkins utilise l'API de DigitalOcean pour créer une nouvelle machine virtuelle, puis utilise la technique décrite par Artur Klauser dans son article [Building Multi-Architecture Docker Images With Buildx, Artur Klauser, Medium, 18 janvier 2020](https://medium.com/@artur.klauser/building-multi-architecture-docker-images-with-buildx-27d80f7e2408) pour créer une image multi-architecture. [J'ai aussi créé un projet GitHub qui aide à mettre cela en place sur la machine virtuelle](https://github.com/dcycle/prepare-docker-buildx).

L'image est disponible sur le [Docker Hub](https://hub.docker.com/r/dcycle/phpstan-drupal/tags?page=1&ordering=last_updated).

Chaque semaine, je pousse une étiquette 4 qui est toujours la dernière version; je pousse aussi une étiquette avec la date et l'heure du jour, par exemple :

* l'étiquette « 4.2021-10-21-20-15-31-UTC » n'a que l'architecture linux/amd64
* l'étiquette « 4.2021-11-17-13-45-26-UTC » a à la fois linux/amd64 et linux/arm64.

Notre test consiste à exécuter l'analyse statique sur le module _node_, qui fait partie du projet Drupal.

Nous avons exécuté nos tests sur la dernière version de Docker Desktop :

* sur un Macbook Pro de mi-2014 à puce Intel i7 à deux cœurs;
* et sur un MacBook Pro M1 Max de 2021.

Dans les deux cas, nous avons alloué 10 Go de mémoire vive à Docker; pour notre mac Intel, nous avons alloué 2 processeurs; et sur M1, nous en avons alloué 5.

Résultats avec émulation
-----

Nous commencerons par utiliser une image Docker construite uniquement pour l'architecture linux/amd64, ce qui force notre Mac M1 à utiliser l'émulation :

    docker pull dcycle/phpstan-drupal:4.2021-10-21-20-15-31-UTC
    time docker run --rm dcycle/phpstan-drupal:4.2021-10-21-20-15-31-UTC /var/www/html/core/modules/node --memory-limit=-1

Sur notre Macbook Intel de 2014, nous obtenons 1:27.258; et sur M1, 1:25.16, pas une augmentation de vitesse dont on parlerait à sa mère dans une lettre (de toute façon, elle ne comprendrait pas).

Dans ce cas, M1 nous avertit :

    WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform was requested

(Pour ces tests, nous ne nous intéressons pas aux résultats de l'analyse statique elle-même, bien qu'il s'y trouve des éléments intéressants; vous pouvez voir comment cela peut être utile pour vos propres projets.)

Résultats avec une image ARM native
-----

Rappelez-vous que l'étiquette « 4.2021-11-17-13-45-26-UTC » était optimisée à la fois pour les puces Intel et M1.

    docker pull dcycle/phpstan-drupal:4.2021-11-17-13-45-26-UTC
    time docker run --rm dcycle/phpstan-drupal:4.2021-11-17-13-45-26-UTC /var/www/html/core/modules/node --memory-limit=-1

Nous avons maintenant une augmentation de vitesse plus étonnante : **9,782 secondes pour le M1**. Sans surprise, le résultat varie très peu sur la puce Intel.

Conclusion
-----

Si vous utilisez des images Docker PHP en mode émulation, il n'y a pratiquement aucune augmentation de vitesse entre un Macbook Pro Intel de 2014 et un Macbook Pro M1 Max.

Cependant, si vous investissez dans des images optimisées pour M1, [comme je l'ai fait avec mon image PHPStan Drupal](https://github.com/dcycle/docker-phpstan-drupal/commit/70324881392f34d24f7f8620e7f2cc72f424e1ee), vous pouvez obtenir des gains de vitesse très intéressants pour vos tâches Docker, PHP ou autres.
