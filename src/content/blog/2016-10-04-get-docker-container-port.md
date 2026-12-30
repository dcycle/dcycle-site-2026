---
title: Getting a Docker container's dynamic port on the command line
translated_title: "Obtenir le port dynamique d'un conteneur Docker en ligne de commande"
id: 2016-10-04
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - snippet
permalink: /snippet/2016-10-04/get-docker-container-port/
redirect_from:
  - /snippet/2016-10-04/
---

<!-- lang: en -->

Generally I like to map my Docker containers to dynamic ports to avoid port collisions, so I'll build my containers like this:

    docker run --name some-container-name -d -p 80 some-image

Here, Docker will find a free port and map it to port 80 on the container.

Although not foolproof, the following code will tell you what that port is:

    PORT="$(docker ps|grep some-container-name|sed \
      's/.*0.0.0.0://g'|sed 's/->.*//g')"

And, if you're using `docker-compose`, you can run, for example:

    PORT=$(docker-compose port web 80)

This will give you something like `0.0.0.0:32790`.

<!-- lang: fr -->

En général, j'aime associer mes conteneurs Docker à des ports dynamiques pour éviter les collisions de ports; je construis donc mes conteneurs comme ceci :

    docker run --name some-container-name -d -p 80 some-image

Ici, Docker trouvera un port libre et l'associera au port 80 du conteneur.

Sans être infaillible, le code suivant vous dira quel est ce port :

    PORT="$(docker ps|grep some-container-name|sed \
      's/.*0.0.0.0://g'|sed 's/->.*//g')"

Et, si vous utilisez `docker-compose`, vous pouvez exécuter, par exemple :

    PORT=$(docker-compose port web 80)

Cela vous donnera quelque chose comme `0.0.0.0:32790`.
