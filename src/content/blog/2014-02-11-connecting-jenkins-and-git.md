---
title: Connecting Jenkins and Git
translated_title: "Connecter Jenkins et Git"
id: 51
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1392137590
tags:
  - blog
permalink: /blog/51/connecting-jenkins-and-git/
redirect_from:
  - /blog/51/
  - /node/51/
---

<!-- lang: en -->

For your Jenkins job to connect to Git, you need two things:

1. An ssh key on your jenkins account
-------------------------------------------

The Jenkins user needs to have a public private key pair. To do this you need to log into your command line as the jenkins user. [Here is how](http://stackoverflow.com/questions/18068358). Use `sudo` if the system asks you for a password.

Once logged in, you can create your SSH key pair, and then add your public key to Github (or whatever you are using).

2. Establish the fingerprint
------------------------------

When you first start using Jenkins, you will probably get the following error:

    Failed to connect to repository : Command "git ls-remote -h ssh://git@example.com/my/repo.git HEAD" returned status code 128:
    stdout:
    stderr: Host key verification failed.
    fatal: The remote end hung up unexpectedly

In order to continue, log into jenkins once again in the command line (make sure you are the jenkins user by typing `sudo su -s /bin/bash jenkins`), and run the command:

    git ls-remote -h ssh://git@example.com/my/repo.git HEAD

Now, you will be able to accept the fingerprint and continue.

<!-- lang: fr -->

Pour que votre tâche Jenkins se connecte à Git, il vous faut deux choses :

1. Une clé ssh dans votre compte jenkins
-------------------------------------------

L'utilisateur Jenkins doit avoir une paire de clés, publique et privée. Pour ce faire, vous devez vous connecter en ligne de commande en tant qu'utilisateur jenkins. [Voici comment](http://stackoverflow.com/questions/18068358). Utilisez `sudo` si le système vous demande un mot de passe.

Une fois connecté, vous pouvez créer votre paire de clés SSH, puis ajouter votre clé publique à Github (ou à ce que vous utilisez).

2. Établir l'empreinte
------------------------------

Lorsque vous commencerez à utiliser Jenkins, vous obtiendrez probablement l'erreur suivante :

    Failed to connect to repository : Command "git ls-remote -h ssh://git@example.com/my/repo.git HEAD" returned status code 128:
    stdout:
    stderr: Host key verification failed.
    fatal: The remote end hung up unexpectedly

Pour continuer, connectez-vous de nouveau à jenkins en ligne de commande (assurez-vous d'être l'utilisateur jenkins en tapant `sudo su -s /bin/bash jenkins`), et exécutez la commande :

    git ls-remote -h ssh://git@example.com/my/repo.git HEAD

Vous pourrez maintenant accepter l'empreinte et continuer.
