---
title: Adding a human-readable timestamp to automatically generated files
translated_title: "Ajouter un horodatage lisible à des fichiers générés automatiquement"
id: 73
image: patent-us34363a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1410958940
tags:
  - snippet
permalink: /blog/73/adding-human-readable-timestamp-automatically-generated-files/
redirect_from:
  - /blog/73/
  - /node/73/
---

<!-- lang: en -->

Let's say you are creating backups as part of a script, and you want each backup to have a human-readable timestamp.

Drush can be used to generate a backup of your Drupal site, and send it to a file:

    drush cc all && drush sql-dump > /backups/backup-$(date '+%Y-%m-%d-%H-%M-%S').sql

This will create a file that looks like:

    /backups/backup2014-09-17-08-53-41.sql

You might also want to include the git commit number in there:

    drush sql-dump > /backups/backup--$(git log --pretty=format:'%h' -n1)--$(date '+%Y-%m-%d-%H-%M-%S').sql

This will create a file that looks like:

    /backups/backup--8818eca--2014-09-17-08-57-57.sql

In case of a problem now you will be able to revert to previous version of your site in case of a problem with your upgrade.

 * Revert your codebase to commit 8818eca (as per the example above).
 * git sqlc < /backups/backup--8818eca--2014-09-17-08-57-57.sql

<!-- lang: fr -->

Disons que vous créez des sauvegardes dans un script, et que vous voulez que chacune ait un horodatage lisible par un humain.

Drush peut servir à générer une sauvegarde de votre site Drupal, et à l'envoyer dans un fichier :

    drush cc all && drush sql-dump > /backups/backup-$(date '+%Y-%m-%d-%H-%M-%S').sql

Cela créera un fichier qui ressemble à :

    /backups/backup2014-09-17-08-53-41.sql

Vous pourriez aussi vouloir y inclure le numéro du commit git :

    drush sql-dump > /backups/backup--$(git log --pretty=format:'%h' -n1)--$(date '+%Y-%m-%d-%H-%M-%S').sql

Cela créera un fichier qui ressemble à :

    /backups/backup--8818eca--2014-09-17-08-57-57.sql

En cas de problème avec votre mise à niveau, vous pourrez maintenant revenir à la version précédente de votre site.

 * Ramenez votre code au commit 8818eca (selon l'exemple ci-dessus).
 * git sqlc < /backups/backup--8818eca--2014-09-17-08-57-57.sql
