---
title: Setting up Gerrit with a git repo
translated_title: "Configurer Gerrit avec un dépôt git"
id: 84
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1417701225
tags:
  - blog
permalink: /blog/84/setting-gerrit-git-repo/
redirect_from:
  - /blog/84/
  - /node/84/
---

<!-- lang: en -->

[Gerrit](https://code.google.com/p/gerrit/) is a free open-source code review platform created by Google. In this post we will set up Gerrit with a Git repo.

Step 1: install Gerrit
----------------------

See [this post](/en/blog/82/setting-gerrit-centos-evaluation/) for instructions on how to install Gerrit on CentOS. We will assume that your Gerrit instance is available at http://gerrit.example.com:8080.

Step 2: Set the canonical URL
-----------------------------

Make sure the canonical web url is correctly set to http://gerrit.example.com:8080. This is required to log into the web interface.

    vi /srv/gerrit/etc/gerrit.config

Once that is done, restart gerrit

    /srv/gerrit/bin/gerrit.sh restart

Step 3: log into Gerrit
-----------------------

Gerrit relies on OpenID, and because of [this bug](https://code.google.com/p/gerrit/issues/detail?id=2677&q=openid&colspec=ID%20Type%20Stars%20Milestone%20Status%20Priority%20Owner%20Summary) Google does not qualify as of this writing. You have to use an alternate "supported" OpenID provider such as Yahoo, which we'll use here: open a Yahoo account which you will use to log into Gerrit. To create the first account, visit your Gerrit front page and create your account by clicking "Register".

Add your name and your public ssh key.

**It is important to set your username as well in order to be able to clone and push git repos.**

*Important note:* I could not figure out how to disable registration of new users to Gerrit, so it is important to set access rules at the project level.

Step 4: Understanding how Gerrit works.
-----------------------------

Gerrit seems to be designed to _manage_ git repos, rather than tack onto an existing workflow ([like Phabricator](/en/blog/81/setting-phabricator-review-code/)). I [looked this up](http://stackoverflow.com/questions/15384799/how-to-update-gerrit-repos-with-changes-submitted-directly-to-git/15393748#15393748) and it seems that Gerrit requires you to host your Git repo on the Gerrit server itself.

If you are already hosting your git repos on Stash, or Gitolite, or GitHub, you might want to experiment using mirroring or some other technique, but for this demo I will make Gerrit the canonical git provider for my repo.

According to [Using Gerrit and Git (video)](https://www.youtube.com/watch?v=Wxx8XndqZ7A), reviews are at the commit level (5 commits = 5 reviews), which may or may not be in line with your shop's practices. The idea is that we want to _force_ developers to squash commits into valuable units for better commit log. We'll see how later on.

Step 5: Move your canonical git repo to Gerrit
-----------------------------

Wherever your current git repo is now, the only way I could get Gerrit to work was to move the Git repo to Gerrit, although [there is a discussion about this (and maybe some workaround)](https://groups.google.com/forum/#!topic/repo-discuss/-QjX2aT-3v0).

So: first thing to do is to log into Gerrit and move to Gerrit's git folder. If you followed [these instructions](/en/blog/82/setting-gerrit-centos-evaluation/) to install Gerrit, your git directory on Gerrit will be at `/root/git`. This is not an ideal location, and is probably not secure, but if you are just evaluating Gerrit with some dummy repositories, it will do.

As described [here](https://groups.google.com/forum/#!topic/repo-discuss/UBxDXPmRMvc), you will need to create a local copy of your external git repo. Gerrit's local copy _will become the canonical git repo for your project_. Here is an example with [one of my projects on GitHub](https://github.com/alberto56/drupal7ci_stage2):

 * Start by going to Projects > Create new project and create a new project `whatever.git`. This will create a new _empty_ git repo on your server at `/root/git/whatever.git`.
 * Now log onto your Gerrit server in the command line and replace the git repo just created with a clone of your _bare_ git repo:

    cd /root/git # I know, this is not ideal, it's just for evaluation!
    rm -rf whatever.git
    git clone --bare https://github.com/alberto56/drupal7ci_stage2.git whatever.git

The above will work because I'm cloning an open source directory. You might need to create an ssh key pair for Gerrit to connect to your git repo if it is not publicly available, but that's outside the scope of this article.

<!-- lang: fr -->

[Gerrit](https://code.google.com/p/gerrit/) est une plateforme de révision de code gratuite et à code source ouvert, créée par Google. Dans cet article, nous configurerons Gerrit avec un dépôt Git.

Étape 1 : installer Gerrit
----------------------

Voir [cet article](/fr/blogue/82/setting-gerrit-centos-evaluation/) pour des instructions sur l'installation de Gerrit sur CentOS. Nous supposerons que votre instance de Gerrit est accessible à http://gerrit.example.com:8080.

Étape 2 : définir l'URL canonique
-----------------------------

Assurez-vous que l'URL web canonique est bien définie à http://gerrit.example.com:8080. C'est nécessaire pour se connecter à l'interface web.

    vi /srv/gerrit/etc/gerrit.config

Une fois cela fait, redémarrez gerrit

    /srv/gerrit/bin/gerrit.sh restart

Étape 3 : se connecter à Gerrit
-----------------------

Gerrit repose sur OpenID et, en raison de [ce bogue](https://code.google.com/p/gerrit/issues/detail?id=2677&q=openid&colspec=ID%20Type%20Stars%20Milestone%20Status%20Priority%20Owner%20Summary), Google n'est pas admissible au moment d'écrire ces lignes. Vous devez utiliser un autre fournisseur OpenID « pris en charge », comme Yahoo, que nous utiliserons ici : ouvrez un compte Yahoo que vous utiliserez pour vous connecter à Gerrit. Pour créer le premier compte, visitez la page d'accueil de votre Gerrit et créez votre compte en cliquant sur « Register ».

Ajoutez votre nom et votre clé ssh publique.

**Il est important de définir aussi votre nom d'utilisateur pour pouvoir cloner et pousser des dépôts git.**

*Note importante :* je n'ai pas trouvé comment désactiver l'inscription de nouveaux utilisateurs à Gerrit; il est donc important de définir des règles d'accès au niveau du projet.

Étape 4 : comprendre comment fonctionne Gerrit
-----------------------------

Gerrit semble être conçu pour _gérer_ des dépôts git, plutôt que pour se greffer à un flux de travail existant ([comme Phabricator](/fr/blogue/81/setting-phabricator-review-code/)). J'ai [cherché l'information](http://stackoverflow.com/questions/15384799/how-to-update-gerrit-repos-with-changes-submitted-directly-to-git/15393748#15393748), et il semble que Gerrit exige que vous hébergiez votre dépôt Git sur le serveur Gerrit lui-même.

Si vous hébergez déjà vos dépôts git sur Stash, Gitolite ou GitHub, vous pourriez expérimenter avec un miroir ou une autre technique, mais pour cette démonstration, je ferai de Gerrit le fournisseur git canonique de mon dépôt.

Selon [Using Gerrit and Git (vidéo)](https://www.youtube.com/watch?v=Wxx8XndqZ7A), les révisions se font au niveau du commit (5 commits = 5 révisions), ce qui peut correspondre ou non aux pratiques de votre équipe. L'idée est que nous voulons _forcer_ les développeurs à regrouper leurs commits en unités utiles pour obtenir un meilleur journal des commits. Nous verrons comment plus loin.

Étape 5 : déplacer votre dépôt git canonique vers Gerrit
-----------------------------

Où que soit votre dépôt git actuel, la seule façon dont j'ai pu faire fonctionner Gerrit a été de déplacer le dépôt Git vers Gerrit, bien qu'[il y ait une discussion à ce sujet (et peut-être une solution de contournement)](https://groups.google.com/forum/#!topic/repo-discuss/-QjX2aT-3v0).

Donc : la première chose à faire est de se connecter à Gerrit et d'aller dans le dossier git de Gerrit. Si vous avez suivi [ces instructions](/fr/blogue/82/setting-gerrit-centos-evaluation/) pour installer Gerrit, votre répertoire git sur Gerrit sera à `/root/git`. Ce n'est pas un emplacement idéal, et ce n'est probablement pas sécuritaire, mais si vous ne faites qu'évaluer Gerrit avec des dépôts factices, cela fera l'affaire.

Comme décrit [ici](https://groups.google.com/forum/#!topic/repo-discuss/UBxDXPmRMvc), vous devrez créer une copie locale de votre dépôt git externe. La copie locale de Gerrit _deviendra le dépôt git canonique de votre projet_. Voici un exemple avec [un de mes projets sur GitHub](https://github.com/alberto56/drupal7ci_stage2) :

 * Commencez par aller à Projects > Create new project et créez un nouveau projet `whatever.git`. Cela créera un nouveau dépôt git _vide_ sur votre serveur à `/root/git/whatever.git`.
 * Connectez-vous maintenant à votre serveur Gerrit en ligne de commande et remplacez le dépôt git qui vient d'être créé par un clone de votre dépôt git _nu_ (bare) :

    cd /root/git # I know, this is not ideal, it's just for evaluation!
    rm -rf whatever.git
    git clone --bare https://github.com/alberto56/drupal7ci_stage2.git whatever.git

Ce qui précède fonctionnera parce que je clone un répertoire à code source ouvert. Vous devrez peut-être créer une paire de clés ssh pour que Gerrit se connecte à votre dépôt git s'il n'est pas accessible au public, mais cela dépasse le cadre de cet article.
