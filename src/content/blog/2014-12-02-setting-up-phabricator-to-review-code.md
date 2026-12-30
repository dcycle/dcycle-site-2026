---
title: Setting up Phabricator to review code
translated_title: "Configurer Phabricator pour réviser du code"
id: 81
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1417553429
tags:
  - blog
permalink: /blog/81/setting-phabricator-review-code/
redirect_from:
  - /blog/81/
  - /node/81/
---

<!-- lang: en -->

Phabricator (no longer available) is a free open-source code review and workflow management system. Here is how it can be integrated into a code-review workflow.

Step 1: install Phabricator and make it track a git repo
---------------------------

 * If you are just evaluating Phabricator you can use [these instructions](/en/blog/79/installing-evaluation-version-phabricator/) to set up an evaluation version in less than an hour.
 * Once that is done, [set up Phabricator to track a git repo](/en/blog/80/setting-phabricator-track-git-repo/).

Step 2: understand the difference between reviews and audits
------------------------------------------------------------

Read [this article](https://secure.phabricator.com/book/phabricator/article/reviews_vs_audit/) which gives a good overview of what a review is and what an audit is in the Phabricator universe. In this tutorial we will be looking at reviews using Phabricator's differential tool.

Step 3: install Phabricator's Arcanist (`arc`) command-line tool
----------------------------------------------------------------

We will use `arc` to communicate between developers' workstations and the Phabricator server. This will allow us to request code reviews without going through the git repo. [Here is the installation guide for arc for Mac OS X](https://secure.phabricator.com/book/phabricator/article/arcanist_mac_os_x/).

Once you have installed `arc`, you need to point it to your Phabricator server and confirm that you are a valid user, here is how:

    arc set-config default http://phabricator.example.com
    arc install-certificate

Follow the instructions on-screen.

By default, it is required for each review to submit a [test plan](https://secure.phabricator.com/book/phabricator/article/differential_test_plans/). If you find this too intrusive, you can disable it (for example, if you define a test plan in your issue tracker):

		# this is done on your Phabricator server, not your local machine
    cd /path/to/phabricator
    bin/config set differential.require-test-plan-field false

Step 4: make a change to you code using git flow
------------------------------------------------

We will be using a simplified [gitflow](http://nvie.com/posts/a-successful-git-branching-model/) development model. The important thing is that discrete code changes with business value will occur on short-lived (less than one sprint) features branches.

Consider the following scenario:

 * Create a simple issue, [something like this](https://github.com/alberto56/drupal7ci_stage2/issues/1).
 * On your local computer, clone the repo and create a new feature branch called dev/1 (I am calling this branch dev/1 because my issue number is 1): `git checkout -b dev/1`.
 * Make as many commits as you with on this branch, related to this issue.
 * You can also push the branch to origin if you like.

Step 5: trigger the review process
----------------------------------

On your computer, make sure you have no uncommitted changes and type:

    arc diff master

This signifies that you would like a review of the diff between master and your current branch.

This will open the nano text editor with a "request for review message". The only thing which is compulsory (unless you disabled it; see above) is the [test plan, which should describe what your change does and how to test it](https://secure.phabricator.com/book/phabricator/article/differential_test_plans/). For example, you might write:

    Test Plan: Remove the Drupal "Powered by" block, check that it's removed

On your issue tracker, you can also set your issue to "needs review", which signals to your colleagues that they can assign themselves to the issue and visit http://phabricator.example.com/differential/ and start the review process. You will be able to add comments to the entire change, or inline in the diffs by clicking on individual line numbers.

At this point any user can comment on the review change.

<!-- lang: fr -->

Phabricator (n'est plus disponible) est un système gratuit et à code source ouvert de révision de code et de gestion de flux de travail. Voici comment il peut être intégré à un flux de travail de révision de code.

Étape 1 : installer Phabricator et lui faire suivre un dépôt git
---------------------------

 * Si vous ne faites qu'évaluer Phabricator, vous pouvez utiliser [ces instructions](/fr/blogue/79/installing-evaluation-version-phabricator/) pour mettre en place une version d'évaluation en moins d'une heure.
 * Une fois cela fait, [configurez Phabricator pour suivre un dépôt git](/fr/blogue/80/setting-phabricator-track-git-repo/).

Étape 2 : comprendre la différence entre les révisions et les audits
------------------------------------------------------------

Lisez [cet article](https://secure.phabricator.com/book/phabricator/article/reviews_vs_audit/), qui donne un bon aperçu de ce que sont une révision et un audit dans l'univers de Phabricator. Dans ce tutoriel, nous verrons les révisions avec l'outil differential de Phabricator.

Étape 3 : installer Arcanist (`arc`), l'outil en ligne de commande de Phabricator
----------------------------------------------------------------

Nous utiliserons `arc` pour communiquer entre les postes de travail des développeurs et le serveur Phabricator. Cela nous permettra de demander des révisions de code sans passer par le dépôt git. [Voici le guide d'installation d'arc pour Mac OS X](https://secure.phabricator.com/book/phabricator/article/arcanist_mac_os_x/).

Une fois `arc` installé, vous devez le faire pointer vers votre serveur Phabricator et confirmer que vous êtes un utilisateur valide; voici comment :

    arc set-config default http://phabricator.example.com
    arc install-certificate

Suivez les instructions à l'écran.

Par défaut, chaque révision doit être accompagnée d'un [plan de test](https://secure.phabricator.com/book/phabricator/article/differential_test_plans/). Si vous trouvez cela trop contraignant, vous pouvez le désactiver (par exemple si vous définissez un plan de test dans votre système de suivi des billets) :

		# this is done on your Phabricator server, not your local machine
    cd /path/to/phabricator
    bin/config set differential.require-test-plan-field false

Étape 4 : faire un changement à votre code avec git flow
------------------------------------------------

Nous utiliserons un modèle de développement [gitflow](http://nvie.com/posts/a-successful-git-branching-model/) simplifié. L'important est que des changements de code distincts, ayant une valeur d'affaires, se fassent dans des branches de fonctionnalité de courte durée (moins d'un sprint).

Considérez le scénario suivant :

 * Créez un billet simple, [quelque chose comme ceci](https://github.com/alberto56/drupal7ci_stage2/issues/1).
 * Sur votre ordinateur local, clonez le dépôt et créez une nouvelle branche de fonctionnalité nommée dev/1 (je nomme cette branche dev/1 parce que mon numéro de billet est 1) : `git checkout -b dev/1`.
 * Faites autant de commits que vous le voulez dans cette branche, en lien avec ce billet.
 * Vous pouvez aussi pousser la branche vers origin si vous le voulez.

Étape 5 : déclencher le processus de révision
----------------------------------

Sur votre ordinateur, assurez-vous de ne pas avoir de changements non commités et tapez :

    arc diff master

Cela signifie que vous aimeriez une révision du diff entre master et votre branche actuelle.

L'éditeur de texte nano s'ouvrira avec un « message de demande de révision ». La seule chose obligatoire (sauf si vous l'avez désactivée; voir plus haut) est le [plan de test, qui devrait décrire ce que fait votre changement et comment le tester](https://secure.phabricator.com/book/phabricator/article/differential_test_plans/). Par exemple, vous pourriez écrire :

    Test Plan: Remove the Drupal "Powered by" block, check that it's removed

Dans votre système de suivi, vous pouvez aussi mettre votre billet à « needs review », ce qui signale à vos collègues qu'ils peuvent s'assigner le billet, visiter http://phabricator.example.com/differential/ et commencer le processus de révision. Vous pourrez ajouter des commentaires sur l'ensemble du changement, ou directement dans les diffs en cliquant sur des numéros de ligne.

À ce stade, tout utilisateur peut commenter le changement en révision.
