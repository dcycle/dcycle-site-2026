---
title: 'Installing Docker and Docker-compose on Ubuntu 16'
translated_title: "Installer Docker et Docker-compose sur Ubuntu 16"
id: dbab31ca
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - snippet
permalink: /blog/dbab31ca/install-docker-ubuntu/
redirect_from:
  - /blog/dbab31ca/
  - /node/dbab31ca/
---

<!-- lang: en -->

Here is a quick script which installs Docker and Docker compose on new Ubuntu 16 VMs:

    curl -sSL https://get.docker.com/ | sh
    curl -L https://github.com/docker/compose/releases/download/1.9.0/docker-compose-`uname -s`-`uname -m` > /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose

You should now have Docker and Docker compose on your Ubuntu VM:

    docker-compose -v
    docker -v

<!-- lang: fr -->

Voici un script rapide qui installe Docker et Docker compose sur de nouvelles machines virtuelles Ubuntu 16 :

    curl -sSL https://get.docker.com/ | sh
    curl -L https://github.com/docker/compose/releases/download/1.9.0/docker-compose-`uname -s`-`uname -m` > /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose

Vous devriez maintenant avoir Docker et Docker compose sur votre machine virtuelle Ubuntu :

    docker-compose -v
    docker -v
