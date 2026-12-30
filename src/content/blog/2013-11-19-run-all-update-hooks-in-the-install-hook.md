---
title: Run all update hooks in the install hook
translated_title: "Exécuter tous les hooks de mise à jour dans le hook d'installation"
id: 43
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1384874736
tags:
  - snippet
permalink: /blog/43/run-all-update-hooks-install-hook/
redirect_from:
  - /blog/43/
  - /node/43/
---

<!-- lang: en -->

I wouldn't recommend this for a contrib module, but for your deployment module, you'll probably want an initial deployment, which calls _only_ the install hook, to result in the site being in the same state as all the update hooks. Note that this can be time-consuming, so it's necessary to `drush en mysite_deploy` rather than the modules page in the GUI. Thus, when you run your simpletests, when you deploy a new common or local environment, you can be confident that your database resembles what you have on an environment which has existed for a longer period of time.

    function mysite_deploy_install() {
      for ($i = 7001; $i < 8000; $i++) {
        $candidate = 'mysite_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }

<!-- lang: fr -->

Je ne recommanderais pas ceci pour un module contrib, mais pour votre module de déploiement, vous voudrez probablement qu'un déploiement initial, qui appelle _seulement_ le hook d'installation, mette le site dans le même état que tous les hooks de mise à jour. Notez que cela peut prendre du temps, il faut donc utiliser `drush en mysite_deploy` plutôt que la page des modules de l'interface graphique. Ainsi, lorsque vous exécutez vos simpletests, ou lorsque vous déployez un nouvel environnement commun ou local, vous pouvez être sûr que votre base de données ressemble à celle d'un environnement qui existe depuis plus longtemps.

    function mysite_deploy_install() {
      for ($i = 7001; $i < 8000; $i++) {
        $candidate = 'mysite_deploy_update_' . $i;
        if (function_exists($candidate)) {
          $candidate();
        }
      }
    }
