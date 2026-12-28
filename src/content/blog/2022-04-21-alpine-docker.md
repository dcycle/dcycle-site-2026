---
title:  "Alpine and Docker, a perfect fit"
translated_title: "Alpine et Docker, un mariage parfait"
author: admin
id: 2022-04-21
tags:
  - blog
permalink: /blog/2022-04-21/alpine-docker/
redirect_from:
  - /blog/2022-04-21/
  - /node/2022-04-21/
---

<!-- lang: en -->

Working with a new M1-powered MacBook has had a big effect on my Docker workflows.

On the one hand, containers properly configured for the ARM achitecture, used by M1, are very fast, as discussed in [Docker PHP on the M1 chip, example with Static Analysis on Drupal: 9 times faster, on November 17, 2021](https://blog.dcycle.com/blog/2021-11-17/m1-docker-php-speed-test/).

On the other hand, I've often gotten very ugly errors when using Docker buildx to try to make multi-platform images, both using PHP and Node. One such error is described in [Warning: 'ldconfig' not found in PATH or not executable](https://github.com/dcycle/docker-drupal/issues/21) -- like I said, very, very ugly and not fun to debug.

I have found that moving from Debian to Alpine-base images has done away with these weird errors completely, while having an agreeable side-effect: vastly smaller images.

We'll look at smaller images in second, but first, some issues I've encountered with Alpine...

PHP and the webserver need to be in separate images
-----

I know that the "Docker way" is to split responsibilities between different containers, so in my projects I've always split out my database container from my PHP container using Docker Compose.

However, perhaps by habit from my pre-Docker days, I've always kept the webserver and PHP applications (Drupal, for example) on the same container. This has always been easy because images like [php](https://hub.docker.com/_/php?tab=tags&page=1&name=apache) and [Drupal](https://hub.docker.com/_/drupal?tab=tags&page=1&name=apache) provide "apache" tags which combine PHP and Apache in the same container.

Upon first toying with Alpine, however, I was puzzled that images didn't provide "alpine-apache" tags. But on further inspection, this makes a lot of sense, since Apache and PHP are really two seprate things: it makes sense to split them into separate containers; this also has the added benefit of making it possible to easily switch out Apache for Nginx if such is your desire.

I touch more on this subject in the article [PHP and Apache (or Nginx) in separate Docker containers using Docker Compose, March 25, 2022](https://blog.dcycle.com/blog/2022-03-25/php-apache-different-containers/).

When I moved one of my projects, the [Dcycle Drupal Starterkit](https://github.com/dcycle/starterkit-drupalsite), to Alpine, I applied this separation into distinct containers with good results. [Here is docker-compose.yml files which demonstrates that](https://github.com/dcycle/starterkit-drupalsite/blob/master/docker-compose.yml).

Alpine over Debian: vastly smaller size
-----

Big image sizes is not just a nuisance, and reducing the size of the Docker images increases the speed of every step of your pipeline, from development to continuous integration to testing to building. Furthermore, any time a developer finds themselves using a slow internet connection, having smaller-sized images can make the difference between working, and waiting.

Let's look at tags [3](https://hub.docker.com/r/dcycle/browsertesting/tags?page=1&name=3) and [4](https://hub.docker.com/r/dcycle/browsertesting/tags?page=1&name=4) of an image I maintain, which [runs end-to-end tests agains a headless browser](https://github.com/dcycle/docker-browsertesting).

At the time of this writing:

* The 3 tag, based Node using Debian Bullseye, is 524.77 MB
* The 4 tag, using Alpine, is 177.03 MB on AMD, and 175.52 MB on ARM.

The Alpine tag is just one third the size of the Debian tag. This has a significant impact on our development cycle here at Dcycle; and I plan to move all images and projects I maintain to Alpine when it is feasible to do so.

<!-- lang: fr -->

Travailler avec un nouveau MacBook à puce M1 a eu un grand effet sur mes flux de travail Docker.

D'une part, les conteneurs bien configurés pour l'architecture ARM, utilisée par la puce M1, sont très rapides, comme nous l'avons vu dans [PHP sur Docker avec la puce M1, exemple d'analyse statique sur Drupal : 9 fois plus rapide, 17 novembre 2021](https://blog.dcycle.com/blog/2021-11-17/m1-docker-php-speed-test/).

D'autre part, j'ai souvent eu de très vilaines erreurs en utilisant Docker buildx pour essayer de créer des images multiplateformes, autant avec PHP qu'avec Node. Une de ces erreurs est décrite dans [Warning: 'ldconfig' not found in PATH or not executable](https://github.com/dcycle/docker-drupal/issues/21) -- comme je l'ai dit, c'est très, très laid et pas amusant à déboguer.

J'ai constaté que passer d'images basées sur Debian à des images basées sur Alpine a complètement éliminé ces erreurs étranges, avec un effet secondaire agréable : des images beaucoup plus petites.

Nous parlerons de la taille des images dans un instant, mais d'abord, quelques problèmes que j'ai rencontrés avec Alpine...

PHP et le serveur web doivent être dans des images séparées
-----

Je sais que la « manière Docker » est de répartir les responsabilités entre différents conteneurs; dans mes projets, j'ai donc toujours séparé mon conteneur de base de données de mon conteneur PHP avec Docker Compose.

Cependant, peut-être par habitude de l'époque où je n'utilisais pas Docker, j'ai toujours gardé le serveur web et les applications PHP (Drupal, par exemple) dans le même conteneur. Cela a toujours été facile parce que des images comme [php](https://hub.docker.com/_/php?tab=tags&page=1&name=apache) et [Drupal](https://hub.docker.com/_/drupal?tab=tags&page=1&name=apache) offrent des étiquettes « apache » qui combinent PHP et Apache dans le même conteneur.

En commençant à jouer avec Alpine, toutefois, j'ai été surpris que les images n'offrent pas d'étiquettes « alpine-apache ». Mais à bien y penser, c'est très logique, car Apache et PHP sont vraiment deux choses distinctes : il est sensé de les répartir dans des conteneurs séparés; cela a aussi l'avantage de permettre de remplacer facilement Apache par Nginx, si tel est votre désir.

J'aborde davantage ce sujet dans l'article [PHP et Apache (ou Nginx) dans des conteneurs Docker séparés avec Docker Compose, 25 mars 2022](https://blog.dcycle.com/blog/2022-03-25/php-apache-different-containers/).

Lorsque j'ai fait passer un de mes projets, le [Dcycle Drupal Starterkit](https://github.com/dcycle/starterkit-drupalsite), à Alpine, j'ai appliqué cette séparation en conteneurs distincts avec de bons résultats. [Voici un fichier docker-compose.yml qui le démontre](https://github.com/dcycle/starterkit-drupalsite/blob/master/docker-compose.yml).

Alpine plutôt que Debian : une taille beaucoup plus petite
-----

Les images volumineuses ne sont pas qu'un simple désagrément : réduire la taille des images Docker accélère chaque étape de votre pipeline, du développement à l'intégration continue, aux tests et à la construction. De plus, chaque fois qu'un développeur se retrouve avec une connexion internet lente, des images plus petites peuvent faire la différence entre travailler et attendre.

Voyons les étiquettes [3](https://hub.docker.com/r/dcycle/browsertesting/tags?page=1&name=3) et [4](https://hub.docker.com/r/dcycle/browsertesting/tags?page=1&name=4) d'une image que je maintiens, qui [exécute des tests de bout en bout dans un navigateur sans interface graphique](https://github.com/dcycle/docker-browsertesting).

Au moment d'écrire ces lignes :

* L'étiquette 3, basée sur Node avec Debian Bullseye, fait 524,77 Mo
* L'étiquette 4, avec Alpine, fait 177,03 Mo sur AMD, et 175,52 Mo sur ARM.

L'étiquette Alpine ne fait que le tiers de la taille de l'étiquette Debian. Cela a une incidence importante sur notre cycle de développement ici chez Dcycle; et je prévois de faire passer à Alpine toutes les images et tous les projets que je maintiens lorsque ce sera faisable.
