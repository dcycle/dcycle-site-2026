---
title:
  en: "Interacting with your Kubernetes cluster"
  fr: "Interagir avec votre grappe Kubernetes"
post: 2020-04-22
step: 5
permalink: /kubernetes/05-interacting
---

<!-- lang: en -->

You manage your different clusters using the `kubectl` command line tool on your local computer.

All the credentials to manage your clusters are in the yaml files such as `$HOME/.kube/kubernetes-helper-kubernetes-tutorial.yml` which we downloaded earlier.

It is a good idea to store all your Kubernetes YAML files in your ~/.kube directory. Keep in mind that these files contain sensitive material so don't share them.

We still need to tell `kubectl` that this file exists. This is done using an environment variable. To make it always available when we use our command line, let's add it to `~/.zshenv` (or `~/.zshenv`, depending on your computer). Edit that file and add the following line to it:

    export KUBECONFIG=~/.kube/config:~/.kube/kubernetes-helper-kubernetes-tutorial.yml
    export KUBECONFIGONDOCKER=/root/.kube/config:/root/.kube/kubernetes-helper-kubernetes-tutorial.yml

The KUBECONFIG environment variable will be used by our `kubectl`. The KUBECONFIGONDOCKER environment is identical, but assumes that our YAML files are in the .kube directory of the root user, which is the case if we run commands on Docker containers which require access to our YAML files. We'll see a concrete example later on.

In the future, if you have several Kubernetes clusters, each will have their own yaml file and the above line might look something like:

    # This is an example!
    export KUBECONFIG=~/.kube/config:~/.kube/my-cluster-one.yaml:~/.kube/some-other-cluster.yaml:~/.kube/a-third-cluster.yaml
    export KUBECONFIGONDOCKER=/root/.kube/config:/root/.kube/my-cluster-one.yaml:/root/.kube/some-other-cluster.yaml:/root/.kube/a-third-cluster.yaml

Every time you modify ~/.zshenv, you need to _source_ it on your open terminal windows; it will be loaded automatically for new terminal windows. On your open terminal windows, you can see that this works by running:

    source ~/.zshenv # or .bash_profile, depends on your computer
    echo $KUBECONFIG

The output should be

    /Users/me/.kube/config:/Users/me/.kube/kubernetes-helper-kubernetes-tutorial.yml

(In new terminal windows, it is not necessary to run `source ~/.zshenv`.)

Now, we can list all available clusters (which Kubernetes calls **contexts**) available to us:

    kubectl config get-contexts

You should see somethng like (but not exactly):

    CURRENT   NAME                          CLUSTER                       AUTHINFO                            NAMESPACE
              docker-for-desktop            docker-for-desktop-cluster    docker-for-desktop
              minikube                      minikube                      minikube
              do-nyc1-kubernetes-tutorial   do-nyc1-kubernetes-tutorial   do-nyc1-kubernetes-tutorial-admin

You might be seeing `docker-for-desktop`, `minikube`, as well our `kubernetes-tutorial` context, which in this case is prefixed with "do-nyc1" for "digital ocean New York datacenter".

Select the appropriate context, in my case this can be done by typing:

    kubectl config use-context do-nyc1-kubernetes-tutorial

Any `kubectl` commands we use henceforth should pertain to our cluster. Let's confirm this works by listing the nodes (or VMs) available on our cluster:

    kubectl get nodes
    # NAME              STATUS    ROLES     AGE       VERSION
    # pool-h80rmo94z-33lp0   Ready     <none>    2h        v1.16.6
    # pool-h80rmo94z-33lp1   Ready     <none>    2h        v1.16.6

> Note that if you get the message "error: You must be logged in to the server (Unauthorized)", you might need to re-download a fresh version of the config file from the dashboard; for that see "Downloading the latest version of your cluster YAML file", above.

<!-- lang: fr -->

Vous gérez vos différentes grappes au moyen de l'outil en ligne de commande `kubectl` sur votre ordinateur local.

Tous les identifiants nécessaires à la gestion de vos grappes se trouvent dans les fichiers YAML, comme `$HOME/.kube/kubernetes-helper-kubernetes-tutorial.yml`, que nous avons téléchargé plus tôt.

C'est une bonne idée de stocker tous vos fichiers YAML de Kubernetes dans votre répertoire ~/.kube. N'oubliez pas que ces fichiers contiennent de l'information sensible; ne les partagez donc pas.

Nous devons encore indiquer à `kubectl` que ce fichier existe. Cela se fait au moyen d'une variable d'environnement. Pour qu'elle soit toujours disponible lorsque nous utilisons la ligne de commande, ajoutons-la à `~/.zshenv` (ou `~/.bash_profile`, selon votre ordinateur). Modifiez ce fichier et ajoutez-y la ligne suivante :

    export KUBECONFIG=~/.kube/config:~/.kube/kubernetes-helper-kubernetes-tutorial.yml
    export KUBECONFIGONDOCKER=/root/.kube/config:/root/.kube/kubernetes-helper-kubernetes-tutorial.yml

La variable d'environnement KUBECONFIG sera utilisée par notre `kubectl`. La variable KUBECONFIGONDOCKER est identique, mais suppose que nos fichiers YAML se trouvent dans le répertoire .kube de l'utilisateur root, ce qui est le cas si nous exécutons des commandes dans des conteneurs Docker qui ont besoin d'accéder à nos fichiers YAML. Nous en verrons un exemple concret plus tard.

À l'avenir, si vous avez plusieurs grappes Kubernetes, chacune aura son propre fichier YAML, et la ligne ci-dessus pourrait ressembler à ceci :

    # This is an example!
    export KUBECONFIG=~/.kube/config:~/.kube/my-cluster-one.yaml:~/.kube/some-other-cluster.yaml:~/.kube/a-third-cluster.yaml
    export KUBECONFIGONDOCKER=/root/.kube/config:/root/.kube/my-cluster-one.yaml:/root/.kube/some-other-cluster.yaml:/root/.kube/a-third-cluster.yaml

Chaque fois que vous modifiez ~/.zshenv, vous devez le recharger (_source_) dans vos fenêtres de terminal ouvertes; il sera chargé automatiquement dans les nouvelles fenêtres de terminal. Dans vos fenêtres ouvertes, vous pouvez vérifier que cela fonctionne en exécutant :

    source ~/.zshenv # or .bash_profile, depends on your computer
    echo $KUBECONFIG

Le résultat devrait être :

    /Users/me/.kube/config:/Users/me/.kube/kubernetes-helper-kubernetes-tutorial.yml

(Dans les nouvelles fenêtres de terminal, il n'est pas nécessaire d'exécuter `source ~/.zshenv`.)

Nous pouvons maintenant lister toutes les grappes (que Kubernetes appelle **contextes**) à notre disposition :

    kubectl config get-contexts

Vous devriez voir quelque chose comme ceci (mais pas exactement) :

    CURRENT   NAME                          CLUSTER                       AUTHINFO                            NAMESPACE
              docker-for-desktop            docker-for-desktop-cluster    docker-for-desktop
              minikube                      minikube                      minikube
              do-nyc1-kubernetes-tutorial   do-nyc1-kubernetes-tutorial   do-nyc1-kubernetes-tutorial-admin

Vous voyez peut-être `docker-for-desktop` et `minikube`, ainsi que notre contexte `kubernetes-tutorial`, qui porte dans ce cas le préfixe « do-nyc1 », pour « centre de données de Digital Ocean à New York ».

Sélectionnez le contexte approprié; dans mon cas, cela se fait en tapant :

    kubectl config use-context do-nyc1-kubernetes-tutorial

Toutes les commandes `kubectl` que nous utiliserons désormais devraient porter sur notre grappe. Confirmons que cela fonctionne en listant les nœuds (ou VM) disponibles dans notre grappe :

    kubectl get nodes
    # NAME              STATUS    ROLES     AGE       VERSION
    # pool-h80rmo94z-33lp0   Ready     <none>    2h        v1.16.6
    # pool-h80rmo94z-33lp1   Ready     <none>    2h        v1.16.6

> Notez que si vous obtenez le message « error: You must be logged in to the server (Unauthorized) », vous devrez peut-être télécharger de nouveau une version à jour du fichier de configuration; consultez à ce sujet « Télécharger la plus récente version du fichier YAML de votre grappe », ci-dessus.
