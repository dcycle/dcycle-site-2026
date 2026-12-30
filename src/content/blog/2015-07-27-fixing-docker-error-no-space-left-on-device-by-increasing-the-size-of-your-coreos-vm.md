---
title: 'Fixing "Docker error : no space left on device" by increasing the size of
  your CoreOS VM'
translated_title: "Corriger « Docker error : no space left on device » en augmentant la taille de votre machine virtuelle CoreOS"
id: 99
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1437961285
tags:
  - blog
permalink: /blog/99/fixing-docker-error-no-space-left-device-increasing-size-your-coreos-vm/
redirect_from:
  - /blog/99/
  - /node/99/
---

<!-- lang: en -->

You might get this error especially with very large projects. We are assuming that your setup is:

 * Your local "bare metal" computer (can be any OS).
 * CoreOS running on Vagrant and VirtualBox.
 * Containers running via Docker on CoreOS.

We are assuming also that you have sufficient free space on your local computer.

Start by confirming that your bare metal computer has sufficient space:

    df -h /
    Filesystem   Size   Used  Avail Capacity   iused    ifree %iused  Mounted on
    /dev/disk1  465Gi  403Gi   61Gi    87% 105788027 16058281   87%   /

Here, we have 61G available. Make sure that this is enough for your project by adding free space to your laptop.

Next, `ssh` into your CoreOS virtual machine and perform the same operation.

    $ df -h /
    Filesystem      Size  Used Avail Use% Mounted on
    /dev/sda9        16G  7.7G  7.2G  52% /

In this case we have 7.2G available on CoreOS with a total of 16G. If this is insufficient for your project, start by installing [this script](https://gist.github.com/michaelneale/1366325a7737c4cb80b0) on your CoreOS box, and run it to remove unused containers and images.

If that is not enough, you will need to increase the size of your VM. Here is how.

Start by backing up all important data on your VM and destroying it:

    vagrant destroy

Now, locate the `.vmdk` image you're using, it should be something like:

    ~/.vagrant.d/boxes/coreos-alpha/752.1.0/virtualbox/coreos_production_vagrant_image.vmdk

Changing its size is a painful process, and involves converting the box to another format, but the following commands should do it (taken from this [GitHub issue](https://github.com/hashicorp/vagrant/issues/2339)):

    cd ~/.vagrant.d/boxes/coreos-alpha/752.1.0/virtualbox/
    VBoxManage clonehd coreos_production_vagrant_image.vmdk temp.vdi --format vdi
    VBoxManage modifyhd temp.vdi --resize 61440
    VBoxManage clonehd temp.vdi resized-disk.vmdk --format vmdk
    rm coreos_production_vagrant_image.vmdk temp.vdi
    mv resized-disk.vmdk coreos_production_vagrant_image.vmdk

Now, re-`vagrant up` your box and log into it:

    vagrant up
    vagrant ssh

You should be seeing more memory:

    df -h /
    Filesystem      Size  Used Avail Use% Mounted on
    /dev/sda9        56G   23M   54G   1% /

Rebuild your Docker container and you should no longer be seeing the `Docker error : no space left on device` error.

<!-- lang: fr -->

Vous pourriez obtenir cette erreur surtout avec de très gros projets. Nous supposons que votre configuration est :

 * Votre ordinateur « physique » local (n'importe quel système d'exploitation).
 * CoreOS dans Vagrant et VirtualBox.
 * Des conteneurs exécutés avec Docker sur CoreOS.

Nous supposons aussi que vous avez assez d'espace libre sur votre ordinateur local.

Commencez par confirmer que votre ordinateur physique a assez d'espace :

    df -h /
    Filesystem   Size   Used  Avail Capacity   iused    ifree %iused  Mounted on
    /dev/disk1  465Gi  403Gi   61Gi    87% 105788027 16058281   87%   /

Ici, nous avons 61G disponibles. Assurez-vous que c'est suffisant pour votre projet, en libérant de l'espace sur votre portable au besoin.

Ensuite, connectez-vous par `ssh` à votre machine virtuelle CoreOS et faites la même opération.

    $ df -h /
    Filesystem      Size  Used Avail Use% Mounted on
    /dev/sda9        16G  7.7G  7.2G  52% /

Dans ce cas, nous avons 7.2G disponibles sur CoreOS, sur un total de 16G. Si c'est insuffisant pour votre projet, commencez par installer [ce script](https://gist.github.com/michaelneale/1366325a7737c4cb80b0) sur votre machine CoreOS, et exécutez-le pour supprimer les conteneurs et images inutilisés.

Si cela ne suffit pas, vous devrez augmenter la taille de votre machine virtuelle. Voici comment.

Commencez par sauvegarder toutes les données importantes de votre machine virtuelle, puis détruisez-la :

    vagrant destroy

Maintenant, localisez l'image `.vmdk` que vous utilisez; ce devrait être quelque chose comme :

    ~/.vagrant.d/boxes/coreos-alpha/752.1.0/virtualbox/coreos_production_vagrant_image.vmdk

Changer sa taille est un processus pénible, qui exige de convertir la machine dans un autre format, mais les commandes suivantes devraient faire l'affaire (tirées de ce [billet GitHub](https://github.com/hashicorp/vagrant/issues/2339)) :

    cd ~/.vagrant.d/boxes/coreos-alpha/752.1.0/virtualbox/
    VBoxManage clonehd coreos_production_vagrant_image.vmdk temp.vdi --format vdi
    VBoxManage modifyhd temp.vdi --resize 61440
    VBoxManage clonehd temp.vdi resized-disk.vmdk --format vmdk
    rm coreos_production_vagrant_image.vmdk temp.vdi
    mv resized-disk.vmdk coreos_production_vagrant_image.vmdk

Maintenant, relancez votre machine avec `vagrant up` et connectez-vous :

    vagrant up
    vagrant ssh

Vous devriez voir plus d'espace :

    df -h /
    Filesystem      Size  Used Avail Use% Mounted on
    /dev/sda9        56G   23M   54G   1% /

Reconstruisez votre conteneur Docker, et vous ne devriez plus voir l'erreur `Docker error : no space left on device`.
