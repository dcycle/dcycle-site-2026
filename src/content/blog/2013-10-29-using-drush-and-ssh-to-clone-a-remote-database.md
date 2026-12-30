---
title: Using Drush and SSH to clone a remote database
translated_title: "Utiliser Drush et SSH pour cloner une base de données distante"
id: 33
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1383067646
tags:
  - blog
permalink: /blog/33/using-drush-and-ssh-clone-remote-database/
redirect_from:
  - /blog/33/
  - /node/33/
---

<!-- lang: en -->

Sometime one needs to clone an entire remote website in order to diagnose certain problems. Here's how I go about it:

The following example assumes that:

 * You have a local webserver, in this example MAMP.
 * You have [Drush](http://drupal.org/project/drush) installed both locally and on your remote server.
 * Make sure you have the same code locally as on your remote server, *but not the sites/default/settings.php file*
 * your site name is "example"
 * your local MySQL credentials are root/root
 * you have SSH public-private key access to your remote server (otherwise you will be prompted for a password)
 * your remote server is at root@example.com

Here is the code for initial site creation:

    cd /path/to/local/drupal
    echo 'create database example' | mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/example
    ssh root@example.com "drush -r /path/to/remote/drupal sql-dump" > ~/remote.sql
    drush sqlc < ~/remote.sql
    rm ~/remote.sql
    drush uli

If you want to replace an existing database with the clone:

    ssh root@example.com "drush -r /path/to/remote/drupal sql-dump" > ~/remote.sql
    drush sqlc < ~/remote.sql
    rm ~/remote.sql
    drush uli

In the above example, you start by setting the working directory to your local Drupal site, then you create a new local database, and create the initial installation and the sites/default/settings.php file. Then you log into the remote server and dump your database to your local computer. Next, import it with `drush sqlc`, delete the local dump, and generate a login link because you don't remember the password to the remote site.

<!-- lang: fr -->

Il faut parfois cloner un site distant en entier afin de diagnostiquer certains problèmes. Voici comment je m'y prends :

L'exemple suivant suppose que :

 * Vous avez un serveur web local, dans cet exemple MAMP.
 * [Drush](http://drupal.org/project/drush) est installé à la fois localement et sur votre serveur distant.
 * Vous avez le même code localement que sur votre serveur distant, *mais pas le fichier sites/default/settings.php*
 * le nom de votre site est « example »
 * vos identifiants MySQL locaux sont root/root
 * vous avez un accès par clé SSH publique-privée à votre serveur distant (sinon, un mot de passe vous sera demandé)
 * votre serveur distant se trouve à root@example.com

Voici le code pour la création initiale du site :

    cd /path/to/local/drupal
    echo 'create database example' | mysql -uroot -proot
    drush si --db-url=mysql://root:root@localhost/example
    ssh root@example.com "drush -r /path/to/remote/drupal sql-dump" > ~/remote.sql
    drush sqlc < ~/remote.sql
    rm ~/remote.sql
    drush uli

Si vous voulez remplacer une base de données existante par le clone :

    ssh root@example.com "drush -r /path/to/remote/drupal sql-dump" > ~/remote.sql
    drush sqlc < ~/remote.sql
    rm ~/remote.sql
    drush uli

Dans l'exemple ci-dessus, vous commencez par définir votre site Drupal local comme répertoire de travail, puis vous créez une nouvelle base de données locale, ainsi que l'installation initiale et le fichier sites/default/settings.php. Ensuite, vous vous connectez au serveur distant et faites une copie de votre base de données sur votre ordinateur local. Importez-la ensuite avec `drush sqlc`, supprimez la copie locale, et générez un lien de connexion parce que vous ne vous souvenez pas du mot de passe du site distant.
