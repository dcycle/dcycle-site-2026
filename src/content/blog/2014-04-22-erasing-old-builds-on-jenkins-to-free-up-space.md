---
title: Erasing old builds on Jenkins to free up space
translated_title: "Effacer les anciennes constructions de Jenkins pour libérer de l'espace"
id: 57
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1398193710
tags:
  - snippet
permalink: /blog/57/erasing-old-builds-jenkins-free-space/
redirect_from:
  - /blog/57/
  - /node/57/
---

<!-- lang: en -->

If you need to free up space on your Jenkins server and you don't mind losing all your old build information, you can do this:

    sudo rm -rf /var/lib/jenkins/jobs/MYJOBNAME/builds
    sudo service jenkins restart
    sudo apachectl restart

<!-- lang: fr -->

Si vous devez libérer de l'espace sur votre serveur Jenkins et que cela ne vous dérange pas de perdre toute l'information sur vos anciennes constructions, vous pouvez faire ceci :

    sudo rm -rf /var/lib/jenkins/jobs/MYJOBNAME/builds
    sudo service jenkins restart
    sudo apachectl restart
