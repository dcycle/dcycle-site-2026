---
title:  "Installing Docker for Windows (not for the faint of heart)"
translated_title: "Installer Docker pour Windows (âmes sensibles s'abstenir)"
id: 2022-03-24
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2022-03-24/installing-docker-for-windows/
redirect_from:
  - /blog/2022-03-24/
  - /node/2022-03-24/
---

<!-- lang: en -->

Here is how to use Docker Desktop for Windows. This has been tested on a Windows 10 Pro (Supposedly if you're using Windows 10 Home, you're out of luck) HP EliteBook with 16 Gb or RAM. (I have found that on machines with less RAM certain errors can occur when dealing with multiple containers.)

If you have installed Docker Desktop for macOS or for Linux, note that installing it for Windows has many, _many_ more steps, so you'll want to set aside at least an hour to get it up and running. You will need to fiddle with the heart of your computer and undergo numerous restarts. Have coffee handy, as well as sweets.

Let's get started
-----

Download the Docker Desktop Installer.exe from https://docs.docker.com/desktop/windows/install/

Run the installer, and answer "Yes" to all the questions.

In the Configuration screen, check:

* Install required Windows components for WSL 2 (WSL means "Windows Subsystem for Linux", that's a good thing).
* Add shortcut to Desktop (always handy).

The installation can take several minutes, and you will have to restart your computer when you're finished.

**Do not launch Docker quite yet! We must set up a few things first!**

Make changes in the BIOS
-----

You will need to make sure "Hardward assisted virtualization" and "data execution prevention" (which I've also seen referred to as "data execution protection", which I think is a mistake but what do I know) are enabled in the BIOS, here is how:

**Restart your computer** and **immediately press the DEL or "delete" key, leaving it pressed until you get a menu on your screen, including an option for BIOS Setup**. (The Delete key is not the backspace key, on an HP laptop is it at the upper-right of the keyboard.)

Enter BIOS Setup (can be by pressing F10), then find "Virtualization Technology (VTx)" and "data execution prevention" (on my laptop this is in Advanced Settings, then Device Configuration) and enable them.

Exit the BIOS config tool, save, and your computer will restart.

Install the WSL 2 Linux Kernel
-----

Go to https://aka.ms/wsl2kernel, which should redirect to a Microsoft site where you can download the WSL2 Linux Kernel Update Package for x64 machines.

Execute the file which runs you through an installation wizard, answer Yes to all questions.

Restart your computer.

Setting up your computer to use Docker
-----

Once your computer is restarted (again), in the Start menu, find "Control Panel", then "programs", and "Programs and features", then, in the sidebar, "Turn Windows features on or off".

Make sure the following are checked:

* Virtual Machine Platform
* Windows Subsystem for Linux
* Hyper-V and its two children

Then save.

You're now ready to start Docker
-----

You probably already know this won't work, so you'll need to brush off your Googling skills because you'll need to do a deep dive in Reddit threads and StackOverflow questions.

But maybe this is your lucky day (lucky days do exist you know):

**Launch the Docker App**

I will assume you got no errors.

Running your first Docker container
-----

In the Start menu, go to the Command Prompt, then type in exactly:

    docker run -d -p 80:80 docker/getting-started

It should say:

    Unable to find image 'docker/getting-started'

The word "Unable" might throw you off, but this actually means everything is working perfectly (I actually [opened a ticket to request that this wording be changed, because of the number of people telling me "Docker deosn't work" because they misinterpreted the word "Unable"](https://github.com/moby/moby/issues/42283))!

You might then get a "Windows Security Alert", and you'll need to allow access.

This command should have started a container which will be accessible on port 80 (the default port). (If you're a power user and your port 80 is already in use on your machine, use 8888:80 instead of 80:80, which will make your container publish a web page on port 8888 instead of 80.

To make sure your conatiner is actually really running, type:

    docker ps

You should see something like:

    b028a2bfd08a   docker/getting-started   "/docker-entrypoint.…"   11 seconds ago   Up 11 seconds   0.0.0.0:80->80/tcp     beautiful_pike

Docker assigns a unique ID and random name to your running container, in my case the name is "beautiful_pike" but yours will be different.

Assuming your container is using port 80, open a browser and type in the URL:

    http://localhost

If you're using a port other than 80, you can use (for example for 8888):

    http://localhost:8888

You should now see a tutorial page which is running on your container, called "Getting Started".

Now you can destroy your running container by typing:

    docker kill beautiful_pike

(Your container's name will be different, as discussed above.)

There's lots more to learn about Docker, which is out of scope for this article, but now that you have Docker working, you can do a bunch of cool things like:

    docker run --rm msoap/ascii-art cowsay 'Happy Coding, Cowperson'

Which will display a cow:

    _________________________
    < Happy Coding, Cowperson >
    -------------------------
           \   ^__^
            \  (oo)\_______
               (__)\       )\/\
                   ||----w |
                   ||     ||

Troubleshooting
-----

If you are having issues with Docker Desktop for Windows, I suggest you do the following:

* Update to the latest version of Windows
* Update to the latest version of Docker (I'll let you figure that out on your own!)
* Reset to factory defaults of Docker (That's in the "bug" section of the Dashboard of Docker Desktop)
* Check the Docker troubleshooting page (no longer available) which might have further tips.
* Get more RAM or figure out how to add RAM limits in your .wslconfig file (no one said this would be a walk in the park)

Resources
-----

* [Hyper-V Virtualisation Disabled in Firmware, SuperUser, answer by Augustus Francis, edited by Glorfindel](https://superuser.com/a/648237)
* [Docker for Windows error: "Hardware assisted virtualization and data execution protection must be enabled in the BIOS", answer by Silverstorm](https://stackoverflow.com/a/39989990/1207752)

<!-- lang: fr -->

Voici comment utiliser Docker Desktop pour Windows. Ceci a été testé sur un HP EliteBook avec Windows 10 Pro (apparemment, si vous utilisez Windows 10 Home, vous n'avez pas de chance) et 16 Go de mémoire vive. (J'ai constaté que sur des machines ayant moins de mémoire, certaines erreurs peuvent survenir avec plusieurs conteneurs.)

Si vous avez déjà installé Docker Desktop pour macOS ou pour Linux, notez que l'installation pour Windows comporte beaucoup, _beaucoup_ plus d'étapes; prévoyez donc au moins une heure pour que tout fonctionne. Vous devrez jouer dans les entrailles de votre ordinateur et subir de nombreux redémarrages. Gardez du café à portée de main, ainsi que des sucreries.

Commençons
-----

Téléchargez Docker Desktop Installer.exe à partir de https://docs.docker.com/desktop/windows/install/

Exécutez l'installateur, et répondez « Yes » à toutes les questions.

Dans l'écran de configuration, cochez :

* Install required Windows components for WSL 2 (WSL signifie « Windows Subsystem for Linux », c'est une bonne chose).
* Add shortcut to Desktop (toujours pratique).

L'installation peut prendre plusieurs minutes, et vous devrez redémarrer votre ordinateur à la fin.

**Ne lancez pas Docker tout de suite! Nous devons d'abord régler quelques détails!**

Faire des changements dans le BIOS
-----

Vous devrez vous assurer que « Hardware assisted virtualization » et « data execution prevention » (que j'ai aussi vu sous le nom de « data execution protection », ce qui est à mon avis une erreur, mais qu'est-ce que j'en sais) sont activés dans le BIOS. Voici comment :

**Redémarrez votre ordinateur** et **appuyez immédiatement sur la touche DEL ou « delete », en la gardant enfoncée jusqu'à ce qu'un menu apparaisse à l'écran, avec une option de configuration du BIOS (BIOS Setup)**. (La touche Delete n'est pas la touche de retour arrière; sur un portable HP, elle se trouve en haut à droite du clavier.)

Entrez dans la configuration du BIOS (cela peut se faire en appuyant sur F10), puis trouvez « Virtualization Technology (VTx) » et « data execution prevention » (sur mon portable, c'est dans Advanced Settings, puis Device Configuration) et activez-les.

Quittez l'outil de configuration du BIOS en enregistrant, et votre ordinateur redémarrera.

Installer le noyau Linux de WSL 2
-----

Allez à https://aka.ms/wsl2kernel, qui devrait vous rediriger vers un site de Microsoft où vous pourrez télécharger le « WSL2 Linux Kernel Update Package for x64 machines ».

Exécutez le fichier, qui vous guidera dans un assistant d'installation, et répondez Yes à toutes les questions.

Redémarrez votre ordinateur.

Configurer votre ordinateur pour utiliser Docker
-----

Une fois votre ordinateur redémarré (encore), dans le menu Démarrer, trouvez « Control Panel », puis « programs », et « Programs and features », puis, dans la barre latérale, « Turn Windows features on or off ».

Assurez-vous que les éléments suivants sont cochés :

* Virtual Machine Platform
* Windows Subsystem for Linux
* Hyper-V et ses deux enfants

Puis enregistrez.

Vous êtes maintenant prêt à démarrer Docker
-----

Vous savez probablement déjà que cela ne fonctionnera pas; il vous faudra donc dépoussiérer vos talents de recherche sur Google, car vous devrez plonger dans des fils Reddit et des questions StackOverflow.

Mais c'est peut-être votre jour de chance (les jours de chance existent, vous savez) :

**Lancez l'application Docker**

Je vais supposer que vous n'avez eu aucune erreur.

Exécuter votre premier conteneur Docker
-----

Dans le menu Démarrer, allez à l'invite de commande (Command Prompt), puis tapez exactement :

    docker run -d -p 80:80 docker/getting-started

Vous devriez voir :

    Unable to find image 'docker/getting-started'

Le mot « Unable » peut vous dérouter, mais cela signifie en fait que tout fonctionne parfaitement (j'ai d'ailleurs [ouvert un billet pour demander que cette formulation soit changée, à cause du nombre de personnes qui me disent « Docker ne fonctionne pas » parce qu'elles ont mal interprété le mot « Unable »](https://github.com/moby/moby/issues/42283))!

Vous pourriez ensuite obtenir une alerte de sécurité Windows (« Windows Security Alert »), et vous devrez autoriser l'accès.

Cette commande devrait avoir démarré un conteneur accessible sur le port 80 (le port par défaut). (Si vous êtes un utilisateur avancé et que votre port 80 est déjà utilisé sur votre machine, utilisez 8888:80 au lieu de 80:80, et votre conteneur publiera une page web sur le port 8888 au lieu du port 80.)

Pour vous assurer que votre conteneur fonctionne réellement, tapez :

    docker ps

Vous devriez voir quelque chose comme :

    b028a2bfd08a   docker/getting-started   "/docker-entrypoint.…"   11 seconds ago   Up 11 seconds   0.0.0.0:80->80/tcp     beautiful_pike

Docker attribue un identifiant unique et un nom aléatoire à votre conteneur; dans mon cas, le nom est « beautiful_pike », mais le vôtre sera différent.

En supposant que votre conteneur utilise le port 80, ouvrez un navigateur et tapez l'URL :

    http://localhost

Si vous utilisez un port autre que 80, vous pouvez utiliser (par exemple pour 8888) :

    http://localhost:8888

Vous devriez maintenant voir une page de tutoriel, nommée « Getting Started », qui est servie par votre conteneur.

Vous pouvez maintenant détruire votre conteneur en tapant :

    docker kill beautiful_pike

(Le nom de votre conteneur sera différent, comme nous l'avons vu plus haut.)

Il y a beaucoup d'autres choses à apprendre sur Docker, ce qui dépasse le cadre de cet article, mais maintenant que Docker fonctionne, vous pouvez faire toutes sortes de choses amusantes comme :

    docker run --rm msoap/ascii-art cowsay 'Happy Coding, Cowperson'

Ce qui affichera une vache :

    _________________________
    < Happy Coding, Cowperson >
    -------------------------
           \   ^__^
            \  (oo)\_______
               (__)\       )\/\
                   ||----w |
                   ||     ||

Dépannage
-----

Si vous avez des problèmes avec Docker Desktop pour Windows, je vous suggère de faire ce qui suit :

* Mettez Windows à jour à la dernière version
* Mettez Docker à jour à la dernière version (je vous laisse trouver comment par vous-même!)
* Rétablissez les paramètres d'usine de Docker (c'est dans la section « bug » du tableau de bord de Docker Desktop)
* Consultez la page de dépannage de Docker (n'est plus disponible), qui peut contenir d'autres conseils.
* Ajoutez de la mémoire vive ou trouvez comment limiter la mémoire dans votre fichier .wslconfig (personne n'a dit que ce serait une promenade de santé)

Ressources
-----

* [Hyper-V Virtualisation Disabled in Firmware, SuperUser, réponse d'Augustus Francis, modifiée par Glorfindel](https://superuser.com/a/648237)
* [Docker for Windows error: "Hardware assisted virtualization and data execution protection must be enabled in the BIOS", réponse de Silverstorm](https://stackoverflow.com/a/39989990/1207752)
