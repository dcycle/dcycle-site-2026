---
title:
  en: "API, not GUI"
  fr: "L'API, pas l'interface graphique"
post: 2020-04-22
step: 3
permalink: /kubernetes/03-api-not-gui
---

<!-- lang: en -->

Managing a Digital Ocean Kubernetes cluster requires downloading a YAML file, _which expires every week or so_.

Logging into the DigitalOcean GUI (graphical user interface) and fiddling with a graphical user interface to get a new copy of the YAML file once a week is not cool. To automate it, now is a good time to get into the habit of interacting with DigitalOcean using the API, not the GUI.

Let's start by getting your API key:

* Go to https://cloud.digitalocean.com/account/api/tokens;
* Create a new token called **mylocaldev** with read-only access (meaning you cannot use the key to modify the cluster's architecture; however you'll still be able to add Drupal instances to the architecture, and remove them);
* I make my token never expire. (If you want to revoke it, you can always revoke it at https://cloud.digitalocean.com/account/api/tokens.)
* Your token will look something like `d630f25abcb3e56253ced4439321c07efb7f1e99241395189e04301f6adda621` (no, that's not my real token, thanks for asking). Write it down on a napkin because it won't be shown again.

Now figure out your cluster's UUID: go back to the Kubernetes section, find your cluster, which is probably still being created, and look at the URL related to it; it should look like: `https://cloud.digitalocean.com/kubernetes/clusters/6130f72a-a8fd-4187-9a18-9fc3ee990894?i=07706e`. In this example, the cluster's UUID is `6130f72a-a8fd-4187-9a18-9fc3ee990894` (the question mark and everything after it is not part of your cluster's UUID). Again, note it down somewhere.

Starting now we'll be running a lot of commands, so if you want you can use a GitHub project I set up for this called Dcycle Kube Helper at <https://github.com/dcycle/dcycle-kube-helper>. Every time we suggest a script, we will link to it on Dcycle Kube Helper page. Feel free to adapt it to your needs, or simply download the Dcycle Kube Helper scripts and run them locally (as in the examples).

If you would like to download dcycle-kube-helper, go ahead and do it now:

    cd ~/Desktop
    git clone https://github.com/dcycle/dcycle-kube-helper.git
    cd ~/Desktop/dcycle-kube-helper

[Let's start with this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/set-digitalocean-token.sh) which will create a file `$HOME/.digitalocean/tutorial-token` to store your token on your computer. Obviously, with your own token and UUID, not the dummy ones from this article:

    export DOCLUSTERNAME=kubernetes-tutorial
    export DOTOKEN=d630f25abcb3e56253ced4439321c07efb7f1e99241395189e04301f6adda621
    export DOCLUSTERUUID=6130f72a-a8fd-4187-9a18-9fc3ee990894
    ./scripts/set-digitalocean-token.sh

Note that the above will store your token in plain text in your home folder. While this is OK for the tutorial, you might want to set more stringent policies if you're using tokens for clusters which contain more sensitive data. For example, the [pass](https://www.passwordstore.org) utilily combined with GPG encryption and full-disk encryption might be better suited to managing production environments, because statistically, someone in your organization will eventually forget their laptop at Dunkin' Donuts. If you manage your Kubernetes cluster from a CI environment such as Jenkins or CircleCI, use those products' secret management systems.

You can see what this file looks like by typing:

    cat "$HOME/.digitalocean/kubernetes-tutorial"

Let's make sure this works. Open up a new terminal window enter [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/check-digitalocean-token.sh):

    export DOCLUSTERNAME=kubernetes-tutorial
    ./scripts/check-digitalocean-token.sh

If you see "Unable to authenticate you", go through the previous section again and make sure you follow all the steps exactly.

If everything works, you should now see some JSON which describes your Kubernetes cluster (including its UUID), which should be provisioned (meaning ready for use) by now.

Notice that we called our file `$HOME/.digitalocean/tutorial-token` and then ran `export DOCLUSTERNAME=tutorial-token` before our call to the test script. This approach will make it easy to manage different token-UUID pairs for different projects.

<!-- lang: fr -->

Gérer une grappe Kubernetes chez Digital Ocean exige de télécharger un fichier YAML, _qui expire environ chaque semaine_.

Se connecter à l'interface graphique de DigitalOcean et y jouer une fois par semaine pour obtenir une nouvelle copie du fichier YAML, ce n'est pas génial. Pour automatiser cela, c'est le bon moment de prendre l'habitude d'interagir avec DigitalOcean au moyen de l'API, et non de l'interface graphique.

Commençons par obtenir votre clé d'API :

* Allez à https://cloud.digitalocean.com/account/api/tokens;
* Créez un nouveau jeton appelé **mylocaldev** avec un accès en lecture seule (vous ne pourrez donc pas utiliser la clé pour modifier l'architecture de la grappe; vous pourrez cependant ajouter des instances de Drupal à l'architecture, et les retirer);
* Je fais en sorte que mon jeton n'expire jamais. (Si vous voulez le révoquer, vous pouvez toujours le faire à https://cloud.digitalocean.com/account/api/tokens.)
* Votre jeton ressemblera à `d630f25abcb3e56253ced4439321c07efb7f1e99241395189e04301f6adda621` (non, ce n'est pas mon vrai jeton, merci de vous en soucier). Notez-le sur une serviette de table, car il ne sera plus affiché.

Trouvez maintenant l'UUID de votre grappe : retournez à la section Kubernetes, trouvez votre grappe, qui est probablement encore en cours de création, et regardez son URL; elle devrait ressembler à ceci : `https://cloud.digitalocean.com/kubernetes/clusters/6130f72a-a8fd-4187-9a18-9fc3ee990894?i=07706e`. Dans cet exemple, l'UUID de la grappe est `6130f72a-a8fd-4187-9a18-9fc3ee990894` (le point d'interrogation et tout ce qui le suit ne font pas partie de l'UUID de votre grappe). Encore une fois, notez-le quelque part.

À partir de maintenant, nous exécuterons beaucoup de commandes; si vous le voulez, vous pouvez donc utiliser un projet GitHub que j'ai créé à cette fin, appelé Dcycle Kube Helper, à <https://github.com/dcycle/dcycle-kube-helper>. Chaque fois que nous proposerons un script, nous fournirons un lien vers celui-ci dans Dcycle Kube Helper. N'hésitez pas à l'adapter à vos besoins, ou simplement à télécharger les scripts de Dcycle Kube Helper et à les exécuter localement (comme dans les exemples).

Si vous voulez télécharger dcycle-kube-helper, faites-le maintenant :

    cd ~/Desktop
    git clone https://github.com/dcycle/dcycle-kube-helper.git
    cd ~/Desktop/dcycle-kube-helper

[Commençons par ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/set-digitalocean-token.sh), qui créera un fichier `$HOME/.digitalocean/tutorial-token` pour stocker votre jeton sur votre ordinateur. Utilisez évidemment vos propres jeton et UUID, et non les valeurs factices de cet article :

    export DOCLUSTERNAME=kubernetes-tutorial
    export DOTOKEN=d630f25abcb3e56253ced4439321c07efb7f1e99241395189e04301f6adda621
    export DOCLUSTERUUID=6130f72a-a8fd-4187-9a18-9fc3ee990894
    ./scripts/set-digitalocean-token.sh

Notez que ce qui précède stockera votre jeton en texte clair dans votre dossier personnel. Bien que cela convienne au tutoriel, vous voudrez peut-être établir des politiques plus strictes si vous utilisez des jetons pour des grappes qui contiennent des données plus sensibles. Par exemple, l'utilitaire [pass](https://www.passwordstore.org), combiné au chiffrement GPG et au chiffrement complet du disque, pourrait être mieux adapté à la gestion d'environnements de production, parce que, statistiquement, quelqu'un dans votre organisation finira par oublier son portable au Dunkin' Donuts. Si vous gérez votre grappe Kubernetes à partir d'un environnement d'intégration continue comme Jenkins ou CircleCI, utilisez les systèmes de gestion des secrets de ces produits.

Vous pouvez voir à quoi ressemble ce fichier en tapant :

    cat "$HOME/.digitalocean/kubernetes-tutorial"

Assurons-nous que cela fonctionne. Ouvrez une nouvelle fenêtre de terminal et entrez [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/check-digitalocean-token.sh) :

    export DOCLUSTERNAME=kubernetes-tutorial
    ./scripts/check-digitalocean-token.sh

Si vous voyez « Unable to authenticate you », reprenez la section précédente et assurez-vous de suivre exactement toutes les étapes.

Si tout fonctionne, vous devriez maintenant voir du JSON qui décrit votre grappe Kubernetes (y compris son UUID), laquelle devrait maintenant être provisionnée (c'est-à-dire prête à être utilisée).

Remarquez que nous avons appelé notre fichier `$HOME/.digitalocean/tutorial-token`, puis exécuté `export DOCLUSTERNAME=tutorial-token` avant d'appeler le script de test. Cette approche facilitera la gestion de différentes paires jeton-UUID pour différents projets.
