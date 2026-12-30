---
title:  "HTTPS on Acquia stage environments with LetsEncrypt, semi-automated"
translated_title: "HTTPS dans les environnements de préproduction d'Acquia avec LetsEncrypt, de façon semi-automatisée"
date:   2018-10-05
tags:
  - blog
  - planet
id: 2018-10-05
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
permalink: /blog/2018-10-05/https-acquia-stage/
redirect_from:
  - /blog/2018-10-05/
---

<!-- lang: en -->

I recently ran into a series of weird issues on my Acquia production environment which I traced back to some code I deployed which depended on my site being served securely using HTTPS.

Acquia Staging environments don't use HTTPS by default and require you to install SSL certificates using a tedious manual process, which in my opinion is outdated, because competitors such as [Platform.sh](https://docs.platform.sh/configuration/routes/https.html) and [Pantheon](https://pantheon.io/features/managed-https), [Aegir](https://www.drupal.org/project/hosting_https), even [Github pages](https://blog.github.com/2018-05-01-github-pages-custom-domains-https/) support lots of automation around HTTPS using Let's Encrypt.

Anyhow, because staging did not have HTTPS, I could not test some code I deployed, which ended up costing me an evening debugging an outage on a production environment. (Any difference between environments will _eventually_ result in an outage.)

I found a great blog post which explains how to set up Let's Encrypt on Acquia environments, [Installing (FREE) Let's Encrypt SSL Certificates on Acquia, by Chris at Redfin solutions, May 2, 2017](https://redfinsolutions.com/blog/installing-free-lets-encrypt-ssl-certificates-acquia). Although the process is very well documented, I made some tweaks:

* First, I prefer using Docker-based solutions rather than install softward on my computer. So, instead of install [certbot](https://certbot.eff.org) on my Mac, I opted to use the [Certbot Docker Image](https://hub.docker.com/r/certbot/certbot/), this has two advantages for me: first, I don't need to install certbot on every machine I use this script on; and second, I don't need to worry about updating certbot, as the Docker image is updated automatically. Of course, this does require that you install Docker on your machine. 
* Second, I automated everything I could. This result in [this gist](https://gist.github.com/alberto56/80c418c656bdf218cae663c3ba227e9a) (a "gist" a basically a single file hosted on Github), a script which you can install locally.

Running the script 
-----

When you put the script locally on your computer (I added it to my project code), at, say `./scripts/set-up-letsencrypt-acquia-stage.sh`, and run it:

* the first time you run it, it will tell you where to put your environment information (in ./acquia-stage-letsencrypt-environments/environment-my-acquia-project-one.source, ./acquia-stage-letsencrypt-environments/environment-my-acquia-project-two.source, etc.), and what to put in those files.
* the next time you run it, it will automate what it can and tell you exactly what you need to do manually.

I tried this and it works for creating new certs, and should work for renewals as well!

<!-- lang: fr -->

J'ai récemment rencontré une série de problèmes étranges dans mon environnement de production Acquia, que j'ai attribués à du code que j'avais déployé et qui dépendait du fait que mon site soit servi de façon sécurisée par HTTPS.

Les environnements de préproduction d'Acquia n'utilisent pas HTTPS par défaut et vous obligent à installer des certificats SSL par un processus manuel fastidieux, qui à mon avis est désuet, parce que des concurrents comme [Platform.sh](https://docs.platform.sh/configuration/routes/https.html) et [Pantheon](https://pantheon.io/features/managed-https), [Aegir](https://www.drupal.org/project/hosting_https), et même [Github pages](https://blog.github.com/2018-05-01-github-pages-custom-domains-https/) offrent beaucoup d'automatisation autour de HTTPS avec Let's Encrypt.

Quoi qu'il en soit, comme la préproduction n'avait pas HTTPS, je n'ai pas pu tester du code que j'ai déployé, ce qui a fini par me coûter une soirée à déboguer une panne dans un environnement de production. (Toute différence entre les environnements finira _un jour_ par entraîner une panne.)

J'ai trouvé un excellent article qui explique comment mettre en place Let's Encrypt dans les environnements d'Acquia, [Installing (FREE) Let's Encrypt SSL Certificates on Acquia, par Chris chez Redfin solutions, 2 mai 2017](https://redfinsolutions.com/blog/installing-free-lets-encrypt-ssl-certificates-acquia). Bien que le processus soit très bien documenté, j'ai fait quelques ajustements :

* D'abord, je préfère utiliser des solutions basées sur Docker plutôt qu'installer des logiciels sur mon ordinateur. Donc, au lieu d'installer [certbot](https://certbot.eff.org) sur mon Mac, j'ai choisi d'utiliser l'[image Docker de Certbot](https://hub.docker.com/r/certbot/certbot/), ce qui a deux avantages pour moi : premièrement, je n'ai pas à installer certbot sur chaque machine où j'utilise ce script; deuxièmement, je n'ai pas à me soucier de mettre certbot à jour, car l'image Docker est mise à jour automatiquement. Bien sûr, cela exige que Docker soit installé sur votre machine.
* Ensuite, j'ai automatisé tout ce que je pouvais. Le résultat est [ce gist](https://gist.github.com/alberto56/80c418c656bdf218cae663c3ba227e9a) (un « gist » est essentiellement un seul fichier hébergé sur Github), un script que vous pouvez installer localement.

Exécuter le script
-----

Lorsque vous mettez le script localement sur votre ordinateur (je l'ai ajouté au code de mon projet), à, disons, `./scripts/set-up-letsencrypt-acquia-stage.sh`, et que vous l'exécutez :

* la première fois, il vous dira où mettre les renseignements sur vos environnements (dans ./acquia-stage-letsencrypt-environments/environment-my-acquia-project-one.source, ./acquia-stage-letsencrypt-environments/environment-my-acquia-project-two.source, etc.), et quoi mettre dans ces fichiers.
* la fois suivante, il automatisera ce qu'il peut et vous dira exactement ce que vous devez faire manuellement.

J'ai essayé, et cela fonctionne pour créer de nouveaux certificats; cela devrait fonctionner aussi pour les renouvellements!
