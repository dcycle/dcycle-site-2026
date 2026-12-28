---
title: Setting up Phabricator to track a git repo
translated_title: "Configurer Phabricator pour suivre un dépôt git"
author: admin
id: 80
created: 1417546235
tags:
  - blog
permalink: /blog/80/setting-phabricator-track-git-repo/
redirect_from:
  - /blog/80/
  - /node/80/
---

<!-- lang: en -->

[Phabricator](http://phabricator.org) is a free open-source code review and workflow management system. Here is how it can be used to track a git repo.

Step 1: install Phabricator
---------------------------

If you are just evaluating Phabricator you can use [these instructions](http://blog.dcycle.com/blog/79/installing-evaluation-version-phabricator) to set up an evaluation version in less than an hour.

Step 2: set up authentication
-----------------------------

By default anyone can create accounts. In this example we will limit new accounts to people with emails from our organization. Go to http://phabricator.example.com/auth/, click `auth.email-domains` and follow the ensuing instructions.

Step 3: make sure you have a GitHub account with a dummy project
----------------------------------------------------------------

Although Phabricator can host Git repos, in our example we will use an existing repo as most organizations already have a git hosting system. We will be using GitHub. Make sure you have an account and a project you can use for testing purposes (you can fork my [Drupal 7 sample site](https://github.com/alberto56/drupal7ci_stage2) if you wish -- See the project's README.md for how to install it).

Step 4: give Phabricator its own GitHub account with access to your repo
------------------------------------------------------------------------

Phabricator needs to access this git repo with an SSH key pair. We do not want to give Phabricator access to all of git, because of security concerns.

 * Open a browser you don't normally use, one on which you are not connected to GitHub with your existing account.
 * Visit GitHub and create a new account. Tip: if you are using Gmail, you can set Phabricator's account's email address to my-email-address+phabricator@gmail.com
 * Take note of the account name and password.
 * Create a public private SSH key pair for Phabricator to link to your Git Repo:

On your computer, type *BUT DO NOT PRESS ENTER JUST YET*:

		ssh-keygen -t rsa -C "my-email-address+phabricator@gmail.com"

*IMPORTANT:* Make sure that at the following prompt you do not enter the default location, or else you will overwrite your existing key. Instead, save the new key to the desktop:

    /Users/my-user-name-on-my-computer/Desktop/id_rsa

Now you can visit [Phabricator's GitHub profile](https://github.com/settings/ssh) and add its public SSH key, which you can retrieve through:

    cat ~/Desktop/id_rsa.pub

Now you can log out of Phabricator's GitHub account and log back into your GitHub account and navigate to your dummy project. In settings > collaborators, you can add the account name you just created.

Step 5: Make Phabricator aware of your Git repo
-----------------------------------------------

Because we are using an external repo to host our project, we need to make Phabricator aware of it.

 * Go to Diffusion, Phabricator's repository management system at http://phabricator.example.com/diffusion/
 * Click "New repository" and follow the instructions for importing an existing repository. *Even though it says "importing", don't worry: "The authoritative master version of the repository will stay where it is now"*
 * Follow the instructions on screen until you reach the "Authentication" section.
 * At the "Authentication" section, click "Add credential"
 * Add the private key you can get by typing `cat ~/Desktop/id_rsa` on your computer.
 * When you hit the page which says "Start import now", check that option and continue.
 * On the next page, you likely will have errors. Fix them on the command line of your Phabricator server as per the instructions, and reload that page until all the status indicators are green.

Note: when attempting to start the daemon, you may get "PHP missing extensions errors". I needed to install posix:

    sudo yum install -y php-posix

Next step
----------

 * [Using Phabricator for code review](http://blog.dcycle.com/blog/81/setting-phabricator-review-code).

<!-- lang: fr -->

[Phabricator](http://phabricator.org) est un système gratuit et à code source ouvert de révision de code et de gestion de flux de travail. Voici comment l'utiliser pour suivre un dépôt git.

Étape 1 : installer Phabricator
---------------------------

Si vous ne faites qu'évaluer Phabricator, vous pouvez utiliser [ces instructions](http://blog.dcycle.com/blog/79/installing-evaluation-version-phabricator) pour mettre en place une version d'évaluation en moins d'une heure.

Étape 2 : configurer l'authentification
-----------------------------

Par défaut, n'importe qui peut créer un compte. Dans cet exemple, nous limiterons les nouveaux comptes aux personnes ayant une adresse courriel de notre organisation. Allez à http://phabricator.example.com/auth/, cliquez sur `auth.email-domains` et suivez les instructions.

Étape 3 : s'assurer d'avoir un compte GitHub avec un projet factice
----------------------------------------------------------------

Bien que Phabricator puisse héberger des dépôts Git, dans notre exemple nous utiliserons un dépôt existant, puisque la plupart des organisations ont déjà un système d'hébergement git. Nous utiliserons GitHub. Assurez-vous d'avoir un compte et un projet que vous pouvez utiliser à des fins de test (vous pouvez faire un fork de mon [site d'exemple Drupal 7](https://github.com/alberto56/drupal7ci_stage2) si vous le voulez -- voir le README.md du projet pour savoir comment l'installer).

Étape 4 : donner à Phabricator son propre compte GitHub avec accès à votre dépôt
------------------------------------------------------------------------

Phabricator doit accéder à ce dépôt git avec une paire de clés SSH. Nous ne voulons pas donner à Phabricator l'accès à tout git, pour des raisons de sécurité.

 * Ouvrez un navigateur que vous n'utilisez pas normalement, dans lequel vous n'êtes pas connecté à GitHub avec votre compte existant.
 * Visitez GitHub et créez un nouveau compte. Conseil : si vous utilisez Gmail, vous pouvez définir l'adresse courriel du compte de Phabricator à my-email-address+phabricator@gmail.com
 * Notez le nom du compte et le mot de passe.
 * Créez une paire de clés SSH, publique et privée, pour que Phabricator se connecte à votre dépôt Git :

Sur votre ordinateur, tapez, *MAIS N'APPUYEZ PAS ENCORE SUR ENTRÉE* :

		ssh-keygen -t rsa -C "my-email-address+phabricator@gmail.com"

*IMPORTANT :* à l'invite suivante, assurez-vous de ne pas saisir l'emplacement par défaut, sinon vous écraserez votre clé existante. Enregistrez plutôt la nouvelle clé sur le bureau :

    /Users/my-user-name-on-my-computer/Desktop/id_rsa

Vous pouvez maintenant visiter le [profil GitHub de Phabricator](https://github.com/settings/ssh) et ajouter sa clé SSH publique, que vous pouvez obtenir avec :

    cat ~/Desktop/id_rsa.pub

Vous pouvez maintenant vous déconnecter du compte GitHub de Phabricator, vous reconnecter à votre propre compte GitHub, et aller à votre projet factice. Dans settings > collaborators, vous pouvez ajouter le nom du compte que vous venez de créer.

Étape 5 : faire connaître votre dépôt Git à Phabricator
-----------------------------------------------

Comme nous utilisons un dépôt externe pour héberger notre projet, nous devons le faire connaître à Phabricator.

 * Allez à Diffusion, le système de gestion de dépôts de Phabricator, à http://phabricator.example.com/diffusion/
 * Cliquez sur « New repository » et suivez les instructions pour importer un dépôt existant. *Même s'il est question d'« importer », ne vous inquiétez pas : « The authoritative master version of the repository will stay where it is now »* (la version de référence du dépôt restera où elle est)
 * Suivez les instructions à l'écran jusqu'à la section « Authentication ».
 * Dans la section « Authentication », cliquez sur « Add credential »
 * Ajoutez la clé privée, que vous pouvez obtenir en tapant `cat ~/Desktop/id_rsa` sur votre ordinateur.
 * Lorsque vous arrivez à la page qui dit « Start import now », cochez cette option et continuez.
 * Sur la page suivante, vous aurez probablement des erreurs. Corrigez-les en ligne de commande sur votre serveur Phabricator selon les instructions, et rechargez cette page jusqu'à ce que tous les indicateurs soient verts.

Note : en essayant de démarrer le démon, vous pourriez obtenir des erreurs d'extensions PHP manquantes. J'ai dû installer posix :

    sudo yum install -y php-posix

Prochaine étape
----------

 * [Utiliser Phabricator pour la révision de code](http://blog.dcycle.com/blog/81/setting-phabricator-review-code).
