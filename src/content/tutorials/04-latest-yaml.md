---
title:
  en: "Downloading the latest version of your cluster YAML file"
  fr: "Télécharger la plus récente version du fichier YAML de votre grappe"
post: 2020-04-22
step: 4
permalink: /kubernetes/04-latest-yaml
---

<!-- lang: en -->

Now, any time you want to get a local copy of the YAML file necessary to interact with your Kubernetes cluster (including now!), you can run [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/get-digitalocean-yaml-file.sh):

    export DOCLUSTERNAME=kubernetes-tutorial
    ./scripts/get-digitalocean-yaml-file.sh

All DigitalOcean Kubernetes clusters need a YAML file to interact when them, and we'll store these YAML files in the `$HOME/.kube` folder. Every week or so, these files will become outdated and no longer usable; all you need to do is rerun the above commands which will overwrite the old YAML file and replace it with a fresh one.

If you want to see what the YAML file looks like, you can run:

    cat "$HOME/.kube/kubernetes-helper-kubernetes-tutorial.yml"

And, again, you can manage several Kubernetes clusters by naming their YAML files accordingly.

**You now have a Kubernetes cluster on Digital Ocean, and you're ready to interact with it. Let's use it!**

<!-- lang: fr -->

Désormais, chaque fois que vous voulez obtenir une copie locale du fichier YAML nécessaire pour interagir avec votre grappe Kubernetes (y compris maintenant!), vous pouvez exécuter [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/get-digitalocean-yaml-file.sh) :

    export DOCLUSTERNAME=kubernetes-tutorial
    ./scripts/get-digitalocean-yaml-file.sh

Toutes les grappes Kubernetes de DigitalOcean nécessitent un fichier YAML pour interagir avec elles, et nous stockerons ces fichiers YAML dans le dossier `$HOME/.kube`. Environ chaque semaine, ces fichiers deviendront périmés et inutilisables; il vous suffira d'exécuter de nouveau les commandes ci-dessus, qui écraseront l'ancien fichier YAML et le remplaceront par un nouveau.

Si vous voulez voir à quoi ressemble le fichier YAML, vous pouvez exécuter :

    cat "$HOME/.kube/kubernetes-helper-kubernetes-tutorial.yml"

Et, encore une fois, vous pouvez gérer plusieurs grappes Kubernetes en nommant leurs fichiers YAML en conséquence.

**Vous avez maintenant une grappe Kubernetes chez Digital Ocean, et vous êtes prêt à interagir avec elle. Utilisons-la!**
