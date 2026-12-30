---
title: Deploying Letsencrypt with Docker-Compose
translated_title: "Déployer Letsencrypt avec Docker-Compose"
id: 7f3ea9e1
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/7f3ea9e1/letsencrypt-docker-compose/
updated: 2026-12-28
redirect_from:
  - /blog/7f3ea9e1/
  - /node/7f3ea9e1/
---

<!-- lang: en -->

Last week I [wrote about setting up a reverse-proxy](/en/blog/170a6078/letsencrypt-drupal-docker/) to serve a number any number of Docker containers via https.

In order for this technique to work with Docker-Compose, we need to add a network to the Docker-Compose container.

Premise
-----

Let's say you have a server, such a stage.example.com, where you are running a number of Docker-Compose based projects, and you want each of them to be available on HTTPS.

You might have previously set up projects on that server using the technique described in [my last post](/en/blog/170a6078/letsencrypt-drupal-docker/), and now you want to deploy a docker-compose based project to the same server using a new domain, my-new-domain.example.com.

Here's how to do it:

Step one: launch your Docker-compose project
-----

Use the appropriate environment variables. A very simple Docker-compose file might look like:

    version: '2'
    
    services:
      httpd:
        image: httpd
        environment:
          VIRTUAL_HOST: my-new-domain.example.com
          LETSENCRYPT_HOST: my-new-domain.example.com
          LETSENCRYPT_EMAIL: me@example.com
        expose:
          - "80"

Run `docker-compose up -d` and your project will be up, but even though the environment variables are correctly set, your site will not be publicly available.

Step two: add your new network and restart your letsencrypt container
-----

You can find your network id by typing `docker network ls`. It should be something like directory_name_default (we'll use that in this example). You can also declare the network name in the compose file so it's always the same.

Now that you know the network id (directory_name_default), you need to add it to the nginx-proxy container, and restart the nginx-letsencrypt container:

    docker network connect directory_name_default nginx-proxy
    docker restart nginx-letsencrypt

<!-- lang: fr -->

La semaine dernière, j'ai [écrit sur la mise en place d'un proxy inverse](/fr/blogue/170a6078/letsencrypt-drupal-docker/) pour servir un nombre quelconque de conteneurs Docker par https.

Pour que cette technique fonctionne avec Docker-Compose, nous devons ajouter un réseau au conteneur Docker-Compose.

Prémisse
-----

Disons que vous avez un serveur, comme stage.example.com, où vous exécutez plusieurs projets basés sur Docker-Compose, et que vous voulez que chacun soit disponible en HTTPS.

Vous avez peut-être déjà mis en place des projets sur ce serveur avec la technique décrite dans [mon dernier article](/fr/blogue/170a6078/letsencrypt-drupal-docker/), et vous voulez maintenant déployer un projet basé sur docker-compose sur le même serveur avec un nouveau domaine, my-new-domain.example.com.

Voici comment faire :

Étape un : lancez votre projet Docker-compose
-----

Utilisez les variables d'environnement appropriées. Un fichier Docker-compose très simple pourrait ressembler à ceci :

    version: '2'
    
    services:
      httpd:
        image: httpd
        environment:
          VIRTUAL_HOST: my-new-domain.example.com
          LETSENCRYPT_HOST: my-new-domain.example.com
          LETSENCRYPT_EMAIL: me@example.com
        expose:
          - "80"

Exécutez `docker-compose up -d` et votre projet sera en marche, mais même si les variables d'environnement sont bien définies, votre site ne sera pas accessible au public.

Étape deux : ajoutez votre nouveau réseau et redémarrez votre conteneur letsencrypt
-----

Vous pouvez trouver l'identifiant de votre réseau en tapant `docker network ls`. Ce devrait être quelque chose comme directory_name_default (que nous utiliserons dans cet exemple). Vous pouvez aussi déclarer le nom du réseau dans le fichier compose pour qu'il soit toujours le même.

Maintenant que vous connaissez l'identifiant du réseau (directory_name_default), vous devez l'ajouter au conteneur nginx-proxy, et redémarrer le conteneur nginx-letsencrypt :

    docker network connect directory_name_default nginx-proxy
    docker restart nginx-letsencrypt
