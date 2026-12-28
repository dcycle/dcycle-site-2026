---
title:
  en: "Installing vanilla Drupal with Helm"
  fr: "Installer un Drupal de base avec Helm"
post: 2020-04-22
step: 8
permalink: /kubernetes/08-drupal-helm
---

<!-- lang: en -->

Our initial setup is complete, time to install our first Drupal site on Kubernetes!

We will not actually create a fully-functional customized Drupal site, but rather use a community chart, just to wake us up slightly.

    helm repo add bitnami https://charts.bitnami.com/bitnami
    # "stable" has been added to your repositories
    helm upgrade --install my-first-vanilla-drupal bitnami/drupal

If everything went well, this should result in something like:

    NOTES:
    *******************************************************************
    *** PLEASE BE PATIENT: Drupal may take a few minutes to install ***
    *******************************************************************

    1. Get the Drupal URL:

      You should be able to access your new Drupal installation through

      http://drupal.local/

    2. Login with the following credentials

      echo Username: user
      echo Password: $(kubectl get secret --namespace default my-first-vanilla-drupal -o jsonpath="{.data.drupal-password}" | base64 --decode)

You can now see Drupal in your list of Helm-deployed applications:

    helm list
    # NAME                   	NAMESPACE	REVISION	UPDATED                              	STATUS  	CHART       	APP VERSION
    # my-first-vanilla-drupal	default  	1       	2020-03-07 02:21:56.9271403 +0000 UTC	deployed	drupal-6.2.8	8.8.2

Let's take a look at our **services**:

    kubectl get services
    # NAME                     TYPE           CLUSTER-IP      EXTERNAL-IP   PORT(S)                      AGE
    # kubernetes               ClusterIP      10.245.0.1      <none>        443/TCP                      35d
    # vanilla-drupal-drupal    LoadBalancer   10.245.210.73   <pending>     80:32232/TCP,443:30494/TCP   50s
    # vanilla-drupal-mariadb   ClusterIP      10.245.86.36    <none>        3306/TCP                     50s

**Services** define your application as an abstraction layer: underlying resources (storage, computing power) may die or change; your service will always be available. In the above example, we have created a database service, and a Drupal service (the Drupal codebase along with a webserver). The external IP of the LoadBalancer service is how we'll access Drupal. In the above example, the external IP is `<pending>`; rerun `kubectl get services` until you see an external IP for the LoadBalancer service. When I tried this I got `138.197.224.150`, so **after waiting five minutes for things to warm up**, when I used a browser to visit `http://138.197.224.150`, I saw an actual running Drupal site. Yay! If after fifteen minutes you're still not seeing a Drupal site, you might have a problem; if you see your Drupal site, let's move on!

If you are not seeing a Drupal site when visiting the URL, it might be useful to visit the DigitalOcean Kubernetes dashboard to see if all your resources have deployed successfully. Adding resources (nodes) to your Kubernetes cluster via the DigitalOcean website might be helpful here. In such cases I have found it useful to delete the application and reinstall it.

First things first
-----

Let's not get too excited just yet. I just wanted to show you a Drupal site so you'd keep reading. However, our site is not set in a way that's optimal for our needs:

* It exposes itself to the outside world via a _LoadBalancer_ instead of _ClusterIP_. This is great if you want to quickly look at a site, but in our case we don't want to access our site directly; rather we'll use a reverse proxy to manage LetsEncrypt. Plus, each LoadBalancer is tied to our cloud provider DigitalOcean charges you $10 a month per LoadBalancer.
* It sets up two 8Gb persistent volumes to store data outside of Kubernetes, you can see these by typing `kubectl get pvc`. These are charged at $0.10 a month by Gb, for a total of $1.60 a month.

We'll prefer a more cost effective way to store data and to access our sites, but that entails a bit more work.

Let's, therefore, delete our first site before moving on:

    helm delete my-first-vanilla-drupal

You might have a volume (or, rather a PVC -- persistent volume claim -- see the [glossary](/en/blog/2020-04-22/kubernetes/glossary/)) lying around which was not deleted (and thus keeps incurring charges), you can delete it like this:

    kubectl get pvc
    # NAME
    # data-my-first-vanilla-drupal-mariadb-0
    # ...

    kubectl delete pvc data-my-first-vanilla-drupal-mariadb-0
    # persistentvolumeclaim "data-my-first-vanilla-drupal-mariadb-0" deleted

<!-- lang: fr -->

Notre configuration initiale est terminée; il est temps d'installer notre premier site Drupal sur Kubernetes!

Nous ne créerons pas vraiment un site Drupal sur mesure pleinement fonctionnel; nous utiliserons plutôt un chart de la communauté, juste pour nous réveiller un peu.

    helm repo add bitnami https://charts.bitnami.com/bitnami
    # "stable" has been added to your repositories
    helm upgrade --install my-first-vanilla-drupal bitnami/drupal

Si tout s'est bien passé, cela devrait donner quelque chose comme ceci :

    NOTES:
    *******************************************************************
    *** PLEASE BE PATIENT: Drupal may take a few minutes to install ***
    *******************************************************************

    1. Get the Drupal URL:

      You should be able to access your new Drupal installation through

      http://drupal.local/

    2. Login with the following credentials

      echo Username: user
      echo Password: $(kubectl get secret --namespace default my-first-vanilla-drupal -o jsonpath="{.data.drupal-password}" | base64 --decode)

Vous pouvez maintenant voir Drupal dans votre liste d'applications déployées avec Helm :

    helm list
    # NAME                   	NAMESPACE	REVISION	UPDATED                              	STATUS  	CHART       	APP VERSION
    # my-first-vanilla-drupal	default  	1       	2020-03-07 02:21:56.9271403 +0000 UTC	deployed	drupal-6.2.8	8.8.2

Jetons un coup d'œil à nos **services** :

    kubectl get services
    # NAME                     TYPE           CLUSTER-IP      EXTERNAL-IP   PORT(S)                      AGE
    # kubernetes               ClusterIP      10.245.0.1      <none>        443/TCP                      35d
    # vanilla-drupal-drupal    LoadBalancer   10.245.210.73   <pending>     80:32232/TCP,443:30494/TCP   50s
    # vanilla-drupal-mariadb   ClusterIP      10.245.86.36    <none>        3306/TCP                     50s

Les **services** définissent votre application comme une couche d'abstraction : les ressources sous-jacentes (stockage, puissance de calcul) peuvent disparaître ou changer; votre service sera toujours disponible. Dans l'exemple ci-dessus, nous avons créé un service de base de données et un service Drupal (le code de Drupal avec un serveur web). L'adresse IP externe du service LoadBalancer est ce qui nous permettra d'accéder à Drupal. Dans l'exemple ci-dessus, l'adresse IP externe est `<pending>`; exécutez de nouveau `kubectl get services` jusqu'à ce que vous voyiez une adresse IP externe pour le service LoadBalancer. Lorsque j'ai essayé, j'ai obtenu `138.197.224.150`; **après avoir attendu cinq minutes que tout se mette en route**, j'ai donc visité `http://138.197.224.150` dans un navigateur et j'ai vu un vrai site Drupal en fonction. Youpi! Si vous ne voyez toujours pas de site Drupal après quinze minutes, il y a peut-être un problème; si vous voyez votre site Drupal, continuons!

Si vous ne voyez pas de site Drupal en visitant l'URL, il peut être utile de visiter le tableau de bord Kubernetes de DigitalOcean pour voir si toutes vos ressources ont été déployées correctement. Ajouter des ressources (nœuds) à votre grappe Kubernetes sur le site web de DigitalOcean pourrait aider. Dans de tels cas, j'ai trouvé utile de supprimer l'application et de la réinstaller.

Commençons par le commencement
-----

Ne nous emballons pas trop vite. Je voulais seulement vous montrer un site Drupal pour que vous poursuiviez votre lecture. Notre site n'est toutefois pas configuré de façon optimale pour nos besoins :

* Il s'expose au monde extérieur au moyen d'un _LoadBalancer_ plutôt que d'un _ClusterIP_. C'est parfait si vous voulez voir rapidement un site, mais, dans notre cas, nous ne voulons pas accéder directement à notre site; nous utiliserons plutôt un proxy inverse pour gérer LetsEncrypt. De plus, chaque LoadBalancer est lié à notre fournisseur infonuagique : DigitalOcean vous facture 10 $ par mois par LoadBalancer.
* Il crée deux volumes persistants de 8 Go pour stocker des données à l'extérieur de Kubernetes; vous pouvez les voir en tapant `kubectl get pvc`. Ils sont facturés 0,10 $ par mois par Go, pour un total de 1,60 $ par mois.

Nous préférerons une façon plus économique de stocker les données et d'accéder à nos sites, mais cela demande un peu plus de travail.

Supprimons donc notre premier site avant de continuer :

    helm delete my-first-vanilla-drupal

Il se peut qu'un volume (ou plutôt un PVC, c'est-à-dire une demande de volume persistant ou « persistent volume claim »; voir le [glossaire](/fr/blogue/2020-04-22/kubernetes/glossary/)) n'ait pas été supprimé (et continue donc d'entraîner des frais); vous pouvez le supprimer ainsi :

    kubectl get pvc
    # NAME
    # data-my-first-vanilla-drupal-mariadb-0
    # ...

    kubectl delete pvc data-my-first-vanilla-drupal-mariadb-0
    # persistentvolumeclaim "data-my-first-vanilla-drupal-mariadb-0" deleted
