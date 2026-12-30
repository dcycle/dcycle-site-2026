---
title:  "Migrating Webforms from Drupal 7 to Drupal 8"
translated_title: "Migrer des formulaires Webform de Drupal 7 à Drupal 8"
date:   2017-12-18
tags:
  - planet
  - blog
id: 2017-12-18
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
permalink: /blog/2017-12-18/migrating-webforms-drupal7-to-drupal8/
redirect_from:
  - /blog/2017-12-18/
---

<!-- lang: en -->

I recently needed to port hundreds of Drupal 7 webforms with thousands of submissions from Drupal 7 to Drupal 8.

My requirements were:

* Node ids need to remain the same
* Webforms need to be [treated as data](https://www.drupal.org/project/webform/issues/2931104): they should be ignored by config export and import, just like nodes and taxonomy terms are. The reasonining is that in my setup, forms are managed by site editors, not developers. (This is not related to migration per se, but was a success criteria for my migration so I'll document my solution here)

Migration from Drupal 7
-----

I could not find a reliable upgrade or migration path from Drupal 7 to Drupal 8. I found [webform_migrate](https://www.drupal.org/project/webform_migrate) lacks documentation (I don't know where to start) and [migrate_webform](https://www.drupal.org/project/migrate_webform) is [meant for Drupal 6, not Drupal 7 as a source](https://www.drupal.org/project/migrate_webform/issues/2279477).

I settled on a my own combination of tools and workflows to perform the migration, all of them available on my Github account.

Using version 8.x-5.x of [webform](https://www.drupal.org/project/webform), I started by enabling `webform`, `webform_node` and `webform_ui` on my Drupal 8 site, this gives me an empty webform node type.

I then followed the instructions for a basic migration, which is outside the scope of this article. I have a [project on Github](https://github.com/dcycle/d6_to_d8_migration_example/tree/7) which I use as starting point from my Drpual 6 and 7 to 8 migrations. The blog post [Custom Drupal-to-Drupal Migrations with Migrate Tools, Drupalize.me, April 26, 2016 by William Hetherington](https://drupalize.me/blog/201604/custom-drupal-drupal-migrations-migrate-tools) provides more information on performing a basic migration of data.

Once you have set up your migration configurations as per those instructions, you should be able to run:

    drush migrate-import upgrade_d7_node_webform --execute-dependencies

And you should see something like:

    Processed 25 items (25 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_node_type'
    Processed 11 items (11 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user_role'
    Processed 0 items (0 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user_role'
    Processed 95 items (95 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user'
    Processed 109 items (109 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_node_webform'

At this point I had all my webforms as nodes with the same node ids on Drupal 7 and Drupal 8, however this does nothing to import the actual forms or submissions.

Importing the data itself
-----

I found that the most efficient way of importing the data was to create my own Drupal 8 module, which [I have published on Dcycle's Github account](https://github.com/dcycle/webform_d7_to_d8), called `webform_d7_to_d8`. (I have decided against publishing this on Drupal.org because I don't plan on maintaining it long-term, and I don't have the resources to combine efforts with existing webform migration modules.)

I did my best to make that module self-explanatory, so you should be able to follow the steps the [README file](https://github.com/dcycle/webform_d7_to_d8), which I will summarize here:

Start by giving your Drupal 8 site access to your Drupal 7 database in `./sites/default/settings.php`:

    $databases['upgrade']['default'] = array (
      'database' => 'drupal7database',
      'username' => 'drupal7user',
      'password' => 'drupal7password',
      'prefix' => '',
      'host' => 'drupal7host',
      'port' => '3306',
      'namespace' => 'Drupal\\Core\\Database\\Driver\\mysql',
      'driver' => 'mysql',
    );

Run the migration with our without options:

    drush ev 'webform_d7_to_d8()'

or

    drush ev 'webform_d7_to_d8(["nid" => 123])'

or

    drush ev 'webform_d7_to_d8(["simulate" => TRUE])'

...

More detailed information can be found in the module's [README file](https://github.com/dcycle/webform_d7_to_d8).

Treating webforms as data
-----

Once you have imported your webforms to Drupal 8, they are treated as configuration, that is, the Webform module assumes that developers, not site builders, will be creating the forms. This may be fine in many cases, however my usecase is that site editors want to create and edit forms directly on the production site, and we don't want them to be tracked by the configuration management system.

[Jacob Rockowitz](https://www.drupal.org/u/jrockowitz) [pointed me in the right direction](https://www.drupal.org/project/webform/issues/2931104) for making sure webforms are not treated as configuration. For that purpose I am using [Drush CMI tools](https://github.com/previousnext/drush_cmi_tools) by Previous Next and documented on their blog post, [Introducing Drush CMI tools, 24 Aug. 2016](https://www.previousnext.com.au/blog/introducing-drush-cmi-tools).

Once you install Drush CMI tools in your `~/.drush` folder and run `drush cc drush`, you can use `druch cexy` and `druch cimy` instead of `drush cim` and `drush cex` in your conguration management process. Here is how and why:

Normally, if you develop your site locally and, say, add a content type or field, or remove a content type of field, you can run `drush cex` to export your newly created configuration. Then, your colleagues can pull your code and run `drush cim` to pull your configuration. `drush cim` can also be used in continuous integration, preproduction, dev, and production environments.

The problem is that `drush cex` exports _all_ configuration, and `drush cim` deletes everything in the database which is not in configuration. In our case, we don't want to consider webforms as configuration but as data, just as nodes as taxonomy terms: we don't want them to be exported along with other configuration; and if they exist on a target environment we want to leave them as they are.

Using Drush CMI tools, you can add a file such as the following to `~/.drush/config-ignore.yml`:

    # See http://blog.dcycle.com/blog/2017-12-18
    ignore:
      - webform.webform.*

This has to be done on all developers' machines or, if you use Docker, on a shared Docker container (which is outside the scope of this article).

Now, for exporting configuration, run:

    drush cexy --destination='/path/to/config/folder'

Now, webforms will not be exported along with other configuration.

We also need to avoid erasing webforms on target environments: if you create a webform on a target environment, then run `drush cim`, you will see something like:

    webform.webform.webform_9521   delete
    webform.webform.webform_8996   delete
    webform.webform.webform_8991   delete
    webform.webform.webform_8986   delete

So, we need to avoid deleting webforms on the target environment when we import configuration. We could just do `drush cim --partial` but this avoids deleting _everything_, not just webforms.

Drush CMI tools provides an alternative:

    drush cimy --source=/path/to/config/folder

This works much like `drush cim --partial`, but it allows you to specify another parameter, --delete-list=/path/to/config-delete.yml

Then, in `config-delete.yml`, you can specify items that you actually want to delete on the target environment, for example content types, fields, and views which do not exist in code. This is dependent on your workflow and they way to set it up isdocumented on the [Drush CMI tools project homepage](https://github.com/previousnext/drush_cmi_tools).

With this in place, we'll have our Drupal 7 webforms on our Drupal 8 site.

<!-- lang: fr -->

J'ai récemment eu à faire passer des centaines de formulaires web, avec des milliers de soumissions, de Drupal 7 à Drupal 8.

Mes exigences étaient :

* Les identifiants de nœuds doivent rester les mêmes
* Les formulaires web doivent être [traités comme des données](https://www.drupal.org/project/webform/issues/2931104) : ils devraient être ignorés par l'exportation et l'importation de la configuration, tout comme les nœuds et les termes de taxonomie. Le raisonnement est que, dans ma configuration, les formulaires sont gérés par les éditeurs du site, pas par les développeurs. (Ce n'est pas lié à la migration en soi, mais c'était un critère de réussite de ma migration; je documenterai donc ma solution ici)

Migration à partir de Drupal 7
-----

Je n'ai pas trouvé de chemin fiable de mise à niveau ou de migration de Drupal 7 à Drupal 8. J'ai constaté que [webform_migrate](https://www.drupal.org/project/webform_migrate) manque de documentation (je ne sais pas par où commencer) et que [migrate_webform](https://www.drupal.org/project/migrate_webform) est [conçu pour Drupal 6, et non Drupal 7, comme source](https://www.drupal.org/project/migrate_webform/issues/2279477).

J'ai opté pour ma propre combinaison d'outils et de flux de travail pour effectuer la migration, tous disponibles sur mon compte Github.

Avec la version 8.x-5.x de [webform](https://www.drupal.org/project/webform), j'ai commencé par activer `webform`, `webform_node` et `webform_ui` sur mon site Drupal 8, ce qui me donne un type de nœud webform vide.

J'ai ensuite suivi les instructions d'une migration de base, ce qui dépasse le cadre de cet article. J'ai un [projet sur Github](https://github.com/dcycle/d6_to_d8_migration_example/tree/7) que j'utilise comme point de départ pour mes migrations de Drupal 6 et 7 à 8. L'article [Custom Drupal-to-Drupal Migrations with Migrate Tools, Drupalize.me, 26 avril 2016, par William Hetherington](https://drupalize.me/blog/201604/custom-drupal-drupal-migrations-migrate-tools) fournit plus de renseignements sur une migration de données de base.

Une fois vos configurations de migration mises en place selon ces instructions, vous devriez pouvoir exécuter :

    drush migrate-import upgrade_d7_node_webform --execute-dependencies

Et vous devriez voir quelque chose comme :

    Processed 25 items (25 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_node_type'
    Processed 11 items (11 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user_role'
    Processed 0 items (0 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user_role'
    Processed 95 items (95 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_user'
    Processed 109 items (109 created, 0 updated, 0 failed, 0 ignored) - done with 'upgrade_d7_node_webform'

À ce stade, j'avais tous mes formulaires web comme nœuds, avec les mêmes identifiants sur Drupal 7 et Drupal 8; toutefois, cela n'importe ni les formulaires eux-mêmes ni les soumissions.

Importer les données elles-mêmes
-----

J'ai constaté que la façon la plus efficace d'importer les données était de créer mon propre module Drupal 8, que [j'ai publié sur le compte Github de Dcycle](https://github.com/dcycle/webform_d7_to_d8), nommé `webform_d7_to_d8`. (J'ai décidé de ne pas le publier sur Drupal.org parce que je ne prévois pas le maintenir à long terme, et que je n'ai pas les ressources pour unir mes efforts à ceux des modules de migration de webform existants.)

J'ai fait de mon mieux pour que ce module s'explique de lui-même; vous devriez donc pouvoir suivre les étapes du [fichier README](https://github.com/dcycle/webform_d7_to_d8), que je résume ici :

Commencez par donner à votre site Drupal 8 accès à votre base de données Drupal 7 dans `./sites/default/settings.php` :

    $databases['upgrade']['default'] = array (
      'database' => 'drupal7database',
      'username' => 'drupal7user',
      'password' => 'drupal7password',
      'prefix' => '',
      'host' => 'drupal7host',
      'port' => '3306',
      'namespace' => 'Drupal\\Core\\Database\\Driver\\mysql',
      'driver' => 'mysql',
    );

Exécutez la migration avec ou sans options :

    drush ev 'webform_d7_to_d8()'

ou

    drush ev 'webform_d7_to_d8(["nid" => 123])'

ou

    drush ev 'webform_d7_to_d8(["simulate" => TRUE])'

...

Vous trouverez des renseignements plus détaillés dans le [fichier README](https://github.com/dcycle/webform_d7_to_d8) du module.

Traiter les formulaires web comme des données
-----

Une fois vos formulaires web importés dans Drupal 8, ils sont traités comme de la configuration, c'est-à-dire que le module Webform suppose que ce sont les développeurs, et non les gestionnaires du site, qui créeront les formulaires. Cela peut convenir dans bien des cas; mais dans mon cas, les éditeurs du site veulent créer et modifier des formulaires directement sur le site de production, et nous ne voulons pas qu'ils soient suivis par le système de gestion de configuration.

[Jacob Rockowitz](https://www.drupal.org/u/jrockowitz) [m'a orienté dans la bonne direction](https://www.drupal.org/project/webform/issues/2931104) pour m'assurer que les formulaires web ne sont pas traités comme de la configuration. À cette fin, j'utilise les [Drush CMI tools](https://github.com/previousnext/drush_cmi_tools) de Previous Next, documentés dans leur article [Introducing Drush CMI tools, 24 août 2016](https://www.previousnext.com.au/blog/introducing-drush-cmi-tools).

Une fois les Drush CMI tools installés dans votre dossier `~/.drush` et `drush cc drush` exécuté, vous pouvez utiliser `druch cexy` et `druch cimy` au lieu de `drush cim` et `drush cex` dans votre processus de gestion de configuration. Voici comment et pourquoi :

Normalement, si vous développez votre site localement et que, disons, vous ajoutez ou retirez un type de contenu ou un champ, vous pouvez exécuter `drush cex` pour exporter votre configuration nouvellement créée. Vos collègues peuvent ensuite récupérer votre code et exécuter `drush cim` pour importer votre configuration. `drush cim` peut aussi être utilisé dans les environnements d'intégration continue, de préproduction, de développement et de production.

Le problème est que `drush cex` exporte _toute_ la configuration, et que `drush cim` supprime de la base de données tout ce qui n'est pas dans la configuration. Dans notre cas, nous ne voulons pas considérer les formulaires web comme de la configuration mais comme des données, tout comme les nœuds et les termes de taxonomie : nous ne voulons pas qu'ils soient exportés avec le reste de la configuration, et s'ils existent dans un environnement cible, nous voulons les laisser tels quels.

Avec les Drush CMI tools, vous pouvez ajouter un fichier comme le suivant à `~/.drush/config-ignore.yml` :

    # See http://blog.dcycle.com/blog/2017-12-18
    ignore:
      - webform.webform.*

Il faut le faire sur les machines de tous les développeurs ou, si vous utilisez Docker, dans un conteneur Docker partagé (ce qui dépasse le cadre de cet article).

Maintenant, pour exporter la configuration, exécutez :

    drush cexy --destination='/path/to/config/folder'

Les formulaires web ne seront désormais plus exportés avec le reste de la configuration.

Nous devons aussi éviter d'effacer les formulaires web dans les environnements cibles : si vous créez un formulaire web dans un environnement cible, puis exécutez `drush cim`, vous verrez quelque chose comme :

    webform.webform.webform_9521   delete
    webform.webform.webform_8996   delete
    webform.webform.webform_8991   delete
    webform.webform.webform_8986   delete

Nous devons donc éviter de supprimer les formulaires web de l'environnement cible lorsque nous importons la configuration. Nous pourrions simplement faire `drush cim --partial`, mais cela évite de supprimer _quoi que ce soit_, pas seulement les formulaires web.

Les Drush CMI tools offrent une solution de rechange :

    drush cimy --source=/path/to/config/folder

Cela fonctionne à peu près comme `drush cim --partial`, mais vous permet de préciser un autre paramètre, --delete-list=/path/to/config-delete.yml

Puis, dans `config-delete.yml`, vous pouvez préciser les éléments que vous voulez réellement supprimer de l'environnement cible, par exemple des types de contenu, des champs et des vues qui n'existent pas dans le code. Cela dépend de votre flux de travail, et la façon de le configurer est documentée sur la [page d'accueil du projet Drush CMI tools](https://github.com/previousnext/drush_cmi_tools).

Avec cela en place, nous aurons nos formulaires web de Drupal 7 sur notre site Drupal 8.
