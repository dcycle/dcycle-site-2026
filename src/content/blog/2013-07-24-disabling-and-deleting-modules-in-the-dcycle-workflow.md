---
title: Disabling and deleting modules in the Dcycle workflow
translated_title: "Désactiver et supprimer des modules dans le flux de travail Dcycle"
id: 18
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1374680795
permalink: /blog/disabling-and-deleting-modules-dcycle-workflow/
redirect_from:
  - /blog/18/
  - /node/18/
---

<!-- lang: en -->

In the dev-stage-prod workflow defined by Dcycle,

* The entire Drupal installation is under version control in a git repo
* Work is done locally
* Changes are pushed to stage, and eventually production, using features and hook_update_n()s.

When you want to delete a module from your installation, start by disabling and uninstalling the module in a hook_update_n(), most likely in your deployment module, as such (for example):

    demo_deploy_update_7032() {
      module_disable(array('bad_module'));
      drupal_uninstall_modules(array('bad_module'));
    }


it is important not to delete it from the repo until you are sure that all environments have disabled the module in their databases, that is, that they have all applied the update 7032.

Consider the following scenario:

* An update hook is created disabling the module, and pushed to git.
* The update hook is applied to the stage and prod sites, but _not_ to the local environment of one of your colleagues.
* bad_module is now deleted from the git repo, and pushed.
* When the git repo is pulled to stage and prod, everything works.
* When your colleague pulls the git repo, the local database _expects_ bad_module to be present, which most likely will result in a PHP error.

To avoid this, a _support period_ can be defined, of two months for example: this means that any environment not updated for two months can crash. With this in mind:

* A minimum of two months must elapse between a module's uninstallation and its deletion.
* Any environment which is not updated at least every two months is expected to crash.
* An automated tool to manage this (for example to remind you to delete a module which was disabled more than two months ago) might be created.

If an environment does crash because a module has been deleted from the git repo, one has two options.

The first, which applies to a local development with no real content, is to simply reinstall the entire site. Because the Dcycle method requires that a deployment module exist, and that enabling on a brand new Drupal installation will deploy your entire site, recreating the site is easy (devel_generate can be used to recreate dummy content in that case).

If a site crashes which has content (worst case: the production site). One can

* git checkout a commit which is known to contain the module before it was deleted.
* Disable and uninstall the module using drush updb -y (which calls the update hook).
* git checkout the latest version of the git repo (in which the module is deleted).

<!-- lang: fr -->

Dans le flux de travail dev-stage-prod défini par Dcycle,

* Toute l'installation Drupal est sous contrôle de version dans un dépôt git
* Le travail se fait localement
* Les changements sont poussés vers la préproduction, puis vers la production, au moyen de features et de hook_update_n().

Lorsque vous voulez supprimer un module de votre installation, commencez par le désactiver et le désinstaller dans un hook_update_n(), probablement dans votre module de déploiement, comme ceci (par exemple) :

    demo_deploy_update_7032() {
      module_disable(array('bad_module'));
      drupal_uninstall_modules(array('bad_module'));
    }


il est important de ne pas le supprimer du dépôt avant d'être sûr que tous les environnements ont désactivé le module dans leur base de données, c'est-à-dire qu'ils ont tous appliqué la mise à jour 7032.

Considérez le scénario suivant :

* Un hook de mise à jour qui désactive le module est créé et poussé vers git.
* Le hook de mise à jour est appliqué aux sites de préproduction et de production, mais _pas_ à l'environnement local d'un de vos collègues.
* bad_module est maintenant supprimé du dépôt git, et le changement est poussé.
* Lorsque le dépôt git est tiré sur la préproduction et la production, tout fonctionne.
* Lorsque votre collègue tire le dépôt git, la base de données locale _s'attend_ à ce que bad_module soit présent, ce qui entraînera fort probablement une erreur PHP.

Pour éviter cela, on peut définir une _période de soutien_, de deux mois par exemple : cela signifie que tout environnement qui n'a pas été mis à jour depuis deux mois peut planter. Dans cette optique :

* Un minimum de deux mois doit s'écouler entre la désinstallation d'un module et sa suppression.
* On s'attend à ce que tout environnement qui n'est pas mis à jour au moins tous les deux mois plante.
* Un outil automatisé pour gérer cela (par exemple pour vous rappeler de supprimer un module désactivé il y a plus de deux mois) pourrait être créé.

Si un environnement plante parce qu'un module a été supprimé du dépôt git, on a deux options.

La première, qui s'applique à un environnement de développement local sans contenu réel, est simplement de réinstaller tout le site. Comme la méthode Dcycle exige qu'un module de déploiement existe, et que son activation sur une toute nouvelle installation de Drupal déploie votre site en entier, recréer le site est facile (devel_generate peut servir à recréer du contenu fictif dans ce cas).

Si un site qui a du contenu plante (dans le pire des cas, le site de production), on peut

* faire un git checkout d'un commit dont on sait qu'il contient le module, avant sa suppression.
* Désactiver et désinstaller le module avec drush updb -y (qui appelle le hook de mise à jour).
* faire un git checkout de la dernière version du dépôt git (dans laquelle le module est supprimé).
