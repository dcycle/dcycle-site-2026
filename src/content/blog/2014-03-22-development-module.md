---
title: Development module
translated_title: "Module de développement"
id: 54
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1395526543
tags:
  - snippet
permalink: /blog/54/development-module/
redirect_from:
  - /blog/54/
  - /node/54/
---

<!-- lang: en -->

When working on a project, I like to have my [site deployment module](/en/blog/44/what-site-deployment-module/), a custom module (for custom code), a single [feature](https://drupal.org/project/features), and a development module.

The purpose of the development module is to enable all development tools at once for a given environment. It consists only of dependencies for the moment but could also define, say, [better dummy content](https://drupal.org/comment/7834865#comment-7834865), mock objects and the like. I'd eventually like to have a way to disable these all at once.

Sometimes when my development database is off-track, I can do away with it and reinstall the site (this is easy because I'm [not cloning the database](/en/blog/48/do-not-clone-database/)]:

    drush si -y; drush en mysite_deploy mysite_devel -y;

Here is what my `mysite_devel`'s `.info` file looks like:

    name = My Site Devel
    core = 7.x
    description = Activate on dev environments only

    dependencies[] = devel
    dependencies[] = search_krumo
    dependencies[] = maillog
    dependencies[] = simpletest
    dependencies[] = masquerade
    dependencies[] = views_ui
    dependencies[] = context_ui
    dependencies[] = devel_generate

<!-- lang: fr -->

Lorsque je travaille sur un projet, j'aime avoir mon [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), un module sur mesure (pour le code sur mesure), une seule [feature](https://drupal.org/project/features), et un module de développement.

Le but du module de développement est d'activer d'un coup tous les outils de développement pour un environnement donné. Il ne contient pour l'instant que des dépendances, mais pourrait aussi définir, disons, du [meilleur contenu factice](https://drupal.org/comment/7834865#comment-7834865), des objets fictifs, et ainsi de suite. J'aimerais un jour avoir une façon de tout désactiver d'un coup.

Parfois, lorsque ma base de données de développement a déraillé, je peux m'en débarrasser et réinstaller le site (c'est facile parce que je [ne clone pas la base de données](/fr/blogue/48/do-not-clone-database/)) :

    drush si -y; drush en mysite_deploy mysite_devel -y;

Voici à quoi ressemble le fichier `.info` de mon `mysite_devel` :

    name = My Site Devel
    core = 7.x
    description = Activate on dev environments only

    dependencies[] = devel
    dependencies[] = search_krumo
    dependencies[] = maillog
    dependencies[] = simpletest
    dependencies[] = masquerade
    dependencies[] = views_ui
    dependencies[] = context_ui
    dependencies[] = devel_generate
