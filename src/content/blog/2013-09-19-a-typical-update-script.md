---
title: A typical update script
translated_title: "Un script de mise à jour typique"
id: 26
image: patent-us1700840a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1379601066
permalink: /blog/typical-update-script/
redirect_from:
  - /blog/26/
  - /node/26/
---

<!-- lang: en -->

    SITE=mysite
    drush vset maintenance_mode 1
    drush cc all
    drush sql-dump > ~/$SITE.sql
    # to restore later on:
    # drush sqlc < ~/$SITE.sql
    drush en $SITE\_deploy
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0

<!-- lang: fr -->

    SITE=mysite
    drush vset maintenance_mode 1
    drush cc all
    drush sql-dump > ~/$SITE.sql
    # to restore later on:
    # drush sqlc < ~/$SITE.sql
    drush en $SITE\_deploy
    drush updb -y
    drush cc all
    drush cron
    drush vset maintenance_mode 0
