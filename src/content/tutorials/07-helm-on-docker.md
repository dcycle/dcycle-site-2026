---
title:
  en: "Do not install Helm, use it within a Docker container"
  fr: "N'installez pas Helm, utilisez-le dans un conteneur Docker"
post: 2020-04-22
step: 7
permalink: /kubernetes/07-helm-on-docker
---

<!-- lang: en -->

I am not a fan of installing software for the following reasons:

* Once you have software on your computer, you need to have a software update policy;
* The more software you have on your computer, the harder it is to reproduce behaviour from one machine to another;
* If you install software for each tutorial you read, you end up with a bunch of dead software on your computer, taking up resources and space.

For these reasons, I prefer using the Docker approach and running everything I need within a _Docker container_. Let's run Helm without installing it:

    docker run -e KUBECONFIG="$KUBECONFIGONDOCKER" -ti --rm -v $(pwd):/apps -v ~/.kube:/root/.kube -v ~/.helm:/root/.helm -v ~/.config/helm:/root/.config/helm -v ~/.cache/helm:/root/.cache/helm alpine/helm

Remember, earlier, when we set the KUBECONFIGONDOCKER environment variable in our .zshenv file? Now we can see it in use: because we're sharing ~/.kube on our local machine with /root/.kube on our helm container, KUBECONFIG would not work on the container. Hence, KUBECONFIGONDOCKER.

You should see some output from the Helm tool, as if you had installed helm locally and typed `helm`.

(In this case we are running helm within a local Docker container based on its [community-supported image](https://hub.docker.com/r/alpine/helm). We are sharing our required local directories with the container, and making sure the container has access to the same `KUBECONFIG` environment variable as we have locally.)

To avoid typing this in every time we need helm, we can add the following **alias** to ~/.zshenv:

    alias helm='docker run -e KUBECONFIG="$KUBECONFIGONDOCKER" -ti --rm -v $(pwd):/apps -v ~/.kube:/root/.kube -v ~/.config/helm:/root/.config/helm -v ~/.cache/helm:/root/.cache/helm -v ~/.helm:/root/.helm alpine/helm'
    source ~/.zshenv
    helm version
    # version.BuildInfo{Version:"v3.1.1", GitCommit:"afe70585407b420d0097d07b21c47dc511525ac8", GitTreeState:"clean", GoVersion:"go1.13.8"}

Your version may differ, but make sure it's 3 or above.

<!-- lang: fr -->

Je ne suis pas un adepte de l'installation de logiciels, pour les raisons suivantes :

* Une fois que vous avez des logiciels sur votre ordinateur, il vous faut une politique de mise à jour des logiciels;
* Plus vous avez de logiciels sur votre ordinateur, plus il est difficile de reproduire un comportement d'une machine à l'autre;
* Si vous installez des logiciels pour chaque tutoriel que vous lisez, vous vous retrouvez avec un tas de logiciels inutilisés sur votre ordinateur, qui occupent des ressources et de l'espace.

Pour ces raisons, je préfère utiliser l'approche Docker et exécuter tout ce dont j'ai besoin dans un _conteneur Docker_. Exécutons Helm sans l'installer :

    docker run -e KUBECONFIG="$KUBECONFIGONDOCKER" -ti --rm -v $(pwd):/apps -v ~/.kube:/root/.kube -v ~/.helm:/root/.helm -v ~/.config/helm:/root/.config/helm -v ~/.cache/helm:/root/.cache/helm alpine/helm

Vous souvenez-vous, plus tôt, d'avoir défini la variable d'environnement KUBECONFIGONDOCKER dans notre fichier .zshenv? Nous la voyons maintenant à l'œuvre : comme nous partageons ~/.kube, sur notre machine locale, avec /root/.kube, dans notre conteneur helm, KUBECONFIG ne fonctionnerait pas dans le conteneur. D'où KUBECONFIGONDOCKER.

Vous devriez voir un résultat de l'outil Helm, comme si vous aviez installé helm localement et tapé `helm`.

(Dans ce cas, nous exécutons helm dans un conteneur Docker local basé sur son [image prise en charge par la communauté](https://hub.docker.com/r/alpine/helm). Nous partageons avec le conteneur nos répertoires locaux requis, et nous nous assurons que le conteneur a accès à la même variable d'environnement `KUBECONFIG` que nous avons localement.)

Pour éviter de taper tout cela chaque fois que nous avons besoin de helm, nous pouvons ajouter l'**alias** suivant à ~/.zshenv :

    alias helm='docker run -e KUBECONFIG="$KUBECONFIGONDOCKER" -ti --rm -v $(pwd):/apps -v ~/.kube:/root/.kube -v ~/.config/helm:/root/.config/helm -v ~/.cache/helm:/root/.cache/helm -v ~/.helm:/root/.helm alpine/helm'
    source ~/.zshenv
    helm version
    # version.BuildInfo{Version:"v3.1.1", GitCommit:"afe70585407b420d0097d07b21c47dc511525ac8", GitTreeState:"clean", GoVersion:"go1.13.8"}

Votre version peut différer, mais assurez-vous qu'il s'agit de la version 3 ou d'une version ultérieure.
