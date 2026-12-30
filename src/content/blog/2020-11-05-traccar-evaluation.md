---
title: Traccar fleet management software evaluation
translated_title: "Évaluation du logiciel de gestion de flotte Traccar"
id: 2020-11-05
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2020-11-05/evaluating-traccar/
redirect_from:
  - /blog/2020-11-05/
  - /node/2020-11-05/
---

<!-- lang: en -->

I found myself in need of managing a fleet of 4 vehicles with a plan to increase to over 20 vehicles in the coming years:

* track milage
* cross-reference fuel usage with milage
* I want my system to be open-source and self-hosted
* I want my system to have Android clients
* I want my system to be installable with a Docker image on a server

My fuel usage is tracked in an Google Sheets database.

Traccar
-----

[Traccar](http://traccar.org) seems to fit the bill on all of the above. It has a [Docker image](https://hub.docker.com/r/traccar/traccar) for easy server installation.

I started by creating a new server (virtual machine) with Docker preisntalled on DigitalOcean using their API.

I then logged onto my new machine and installed Traccar server as per the [Docker documentation](https://hub.docker.com/r/traccar/traccar):

    mkdir -p /var/docker/traccar/logs
    docker run \
      --rm \
      --entrypoint cat \
      traccar/traccar:latest \
      /opt/traccar/conf/traccar.xml > /var/docker/traccar/traccar.xml

I did not modify the xml file. I used the defaults for my evaluation. I then started my container:

    docker run \
      -d --restart always \
      --name traccar \
      --hostname traccar \
      -p 80:8082 \
      -p 5000-5150:5000-5150 \
      -p 5000-5150:5000-5150/udp \
      -v /var/docker/traccar/logs:/opt/traccar/logs:rw \
      -v /var/docker/traccar/traccar.xml:/opt/traccar/conf/traccar.xml:ro \
      traccar/traccar:latest

At this point I could visit port 80 on my server, log in using the default admin/admin, change my email and password, and view my fleet of zero vehciles.

Next up, I installed Traccar fleet management software on my Android phone: I went to the Google Play Store and installed the free Traccar client software.

I allowed the software to access the device's location (obviously), changed the server tracker URL to port 5055 of my server, and took note of the device's "identifier" which looks like 1234567. Then, on my Traccar dashboard, I added a device using the device's "Device identifier" and the name "test", and voilà! Next step is to test this with multiple devices.

<img src="/assets/img/2020-11-05-traccar-evaluation/traccar-dashboard.jpg" alt="Traccar dashboard with one user"/>

<!-- lang: fr -->

J'ai eu besoin de gérer une flotte de 4 véhicules, qui devrait passer à plus de 20 véhicules dans les prochaines années :

* suivre le kilométrage
* recouper la consommation de carburant avec le kilométrage
* je veux que mon système soit à code source ouvert et auto-hébergé
* je veux que mon système ait des clients Android
* je veux que mon système puisse être installé avec une image Docker sur un serveur

Ma consommation de carburant est consignée dans une base de données Google Sheets.

Traccar
-----

[Traccar](http://traccar.org) semble répondre à tous les critères ci-dessus. Il a une [image Docker](https://hub.docker.com/r/traccar/traccar) pour une installation facile sur un serveur.

J'ai commencé par créer un nouveau serveur (machine virtuelle) avec Docker préinstallé chez DigitalOcean au moyen de leur API.

Je me suis ensuite connecté à ma nouvelle machine et j'ai installé le serveur Traccar selon la [documentation Docker](https://hub.docker.com/r/traccar/traccar) :

    mkdir -p /var/docker/traccar/logs
    docker run \
      --rm \
      --entrypoint cat \
      traccar/traccar:latest \
      /opt/traccar/conf/traccar.xml > /var/docker/traccar/traccar.xml

Je n'ai pas modifié le fichier xml. J'ai utilisé les valeurs par défaut pour mon évaluation. J'ai ensuite démarré mon conteneur :

    docker run \
      -d --restart always \
      --name traccar \
      --hostname traccar \
      -p 80:8082 \
      -p 5000-5150:5000-5150 \
      -p 5000-5150:5000-5150/udp \
      -v /var/docker/traccar/logs:/opt/traccar/logs:rw \
      -v /var/docker/traccar/traccar.xml:/opt/traccar/conf/traccar.xml:ro \
      traccar/traccar:latest

À ce stade, je pouvais visiter le port 80 de mon serveur, me connecter avec les valeurs par défaut admin/admin, changer mon adresse courriel et mon mot de passe, et voir ma flotte de zéro véhicule.

Ensuite, j'ai installé le logiciel de gestion de flotte Traccar sur mon téléphone Android : je suis allé sur le Google Play Store et j'ai installé le logiciel client gratuit de Traccar.

J'ai autorisé le logiciel à accéder à la position de l'appareil (évidemment), changé l'URL du serveur de suivi pour le port 5055 de mon serveur, et pris note de l'« identifiant » de l'appareil, qui ressemble à 1234567. Puis, dans mon tableau de bord Traccar, j'ai ajouté un appareil avec son « Device identifier » et le nom « test », et voilà! La prochaine étape est de tester cela avec plusieurs appareils.

<img src="/assets/img/2020-11-05-traccar-evaluation/traccar-dashboard.jpg" alt="Tableau de bord Traccar avec un utilisateur"/>
