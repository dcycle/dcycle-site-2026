---
title:
  en: "Setting up Jenkins"
  fr: "Mettre en place Jenkins"
post: 2020-04-22
step: 15
permalink: /kubernetes/15-jenkins
---

<!-- lang: en -->

We'll set up a Jenkins continuous integration server on our cluster, to be responsible for being informed when a new push is made to a specific branch of our GitHub project via a webhook.

First, let's set up Jenkins using [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-jenkins.sh):

    ./scripts/install-jenkins.sh

Note that we're using the dcycle/jenkins-helm image because we want Jenkins to have helm installed on our our Jenkins image.

Follow the instructions in the "Get your 'admin' password" section to get your password. You can also use [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/get-jenkins-admin-password.sh):

    ./scripts/get-jenkins-admin-password.sh

We now need to add a URL to access jenkins (use your own domain instead of "example.com") using [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-jenkins-domain.sh):

    export DOMAIN=jenkins.example.com
    ./scripts/install-jenkins-domain.sh

In some cases this might give you a error or not give you the "All done!" message. If such is the case, run it repeatedly.

Once yousee the "All done!" message, repeatedly run:

    kubectl describe certificate my-https-secret

Until you see, in the "message" section, that all is well ("up to date and has not expired").

You can also repeatedy run:

    kubectl get pods

To see when Jenkins is ready (it should be "running" and have a status of "ready"). Once it is, you will now be able to visit https://jenkins.example.com in the browser and log in.

We still need a few things to happen for our Jenkins server to be ready for action:

First We need Jenkins to receive Webhooks from Github
-----

One of our success criteria in this tutorial is make sure when a new github branch gets created, a new environment gets created as well. How environments are created: we build a Docker image, store it on a registry. Then we use a helm chart to fetch that environment and build a temporary environment with a domain name corresponding to the branch name.

_When are environments created?_ And, for that matter, _When are environments deleted?_ We'll use the concept of **webhooks** for that a bit later on. Webhooks are a way of pushing information from one system to another. Later on, we'll tell GitHub that every time a branch is created, deleted or updated, it should make a request to a URL resembling https://jenkins.example.com/webhook/bla/bla/bla.

There is a Jenkins plugin for exactly this purpose, the [Jenkins Generic Webhook Trigger](https://plugins.jenkins.io/generic-webhook-trigger/) plugin.

Go ahead and install it by visiting /pluginManager/available on your Jenkins server.

When you set it up, a token will be provided, so that the Payload URL will look like https://jenkins.example.com/generic-webhook-trigger/invoke?token=DqUoqJERmkqDVs1pnoSJBeq6RJw. In your GitHub project, in Settings: Webhooks, you will be able to add a Webhook which calls this URL only when branches are created, updated or deleted.

Next, we need Jenkins to manage some secrets
-----

We will need Jenkins to know the following secrets:

* Our DigitalOcean API security Token.
* Our DigitalOcean Cluster UUID.
* Our Docker Hub username.
* Our Docker Hub password.

This information is all very sensitive, and for this Jenkins, like any other Continous Integration system, uses _secret management_ which Jenkins calls "credentials". Here is how it works:

* On Jenkins, go to the credentials page at /credentials/store/system/.
* Use "Global credentials" if you want your credentials to be accessible to all your jobs on your servers. You can also limit access to your credentials, which is outside the scope of this article.
* Once in the "Global credentials" page, you can add the credentials you need, then access them from any of your Jenkins jobs.

<!-- lang: fr -->

Nous mettrons en place, sur notre grappe, un serveur d'intégration continue Jenkins, qui sera informé au moyen d'un webhook lorsqu'un nouveau push est fait sur une branche précise de notre projet GitHub.

D'abord, mettons en place Jenkins avec [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-jenkins.sh) :

    ./scripts/install-jenkins.sh

Notez que nous utilisons l'image dcycle/jenkins-helm parce que nous voulons que helm soit installé dans notre image Jenkins.

Suivez les instructions de la section « Get your 'admin' password » pour obtenir votre mot de passe. Vous pouvez aussi utiliser [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/get-jenkins-admin-password.sh) :

    ./scripts/get-jenkins-admin-password.sh

Nous devons maintenant ajouter une URL pour accéder à Jenkins (utilisez votre propre domaine au lieu d'« example.com ») avec [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-jenkins-domain.sh) :

    export DOMAIN=jenkins.example.com
    ./scripts/install-jenkins-domain.sh

Dans certains cas, cela peut produire une erreur ou ne pas afficher le message « All done! ». Si c'est le cas, exécutez le script à répétition.

Une fois que vous voyez le message « All done! », exécutez à répétition :

    kubectl describe certificate my-https-secret

Jusqu'à ce que vous voyiez, dans la section « message », que tout va bien (« up to date and has not expired »).

Vous pouvez aussi exécuter à répétition :

    kubectl get pods

Pour voir quand Jenkins est prêt (il devrait être « running » et avoir l'état « ready »). Une fois qu'il l'est, vous pourrez visiter https://jenkins.example.com dans le navigateur et vous connecter.

Il manque encore quelques éléments pour que notre serveur Jenkins soit prêt à l'action :

D'abord, Jenkins doit recevoir des webhooks de Github
-----

L'un de nos critères de réussite dans ce tutoriel est de nous assurer que, lorsqu'une nouvelle branche GitHub est créée, un nouvel environnement est créé aussi. Voici comment les environnements sont créés : nous construisons une image Docker et la stockons dans un registre. Nous utilisons ensuite un chart helm pour récupérer cette image et construire un environnement temporaire avec un nom de domaine correspondant au nom de la branche.

_Quand les environnements sont-ils créés?_ Et, d'ailleurs, _quand les environnements sont-ils supprimés?_ Nous utiliserons un peu plus tard le concept de **webhooks** pour cela. Les webhooks sont une façon de pousser de l'information d'un système à un autre. Plus tard, nous dirons à GitHub que, chaque fois qu'une branche est créée, supprimée ou mise à jour, il doit faire une requête à une URL qui ressemble à https://jenkins.example.com/webhook/bla/bla/bla.

Il existe un plugiciel Jenkins exactement à cette fin, le plugiciel [Jenkins Generic Webhook Trigger](https://plugins.jenkins.io/generic-webhook-trigger/).

Installez-le en visitant /pluginManager/available sur votre serveur Jenkins.

Lorsque vous le configurerez, un jeton sera fourni, de sorte que l'URL de charge utile (Payload URL) ressemblera à https://jenkins.example.com/generic-webhook-trigger/invoke?token=DqUoqJERmkqDVs1pnoSJBeq6RJw. Dans votre projet GitHub, sous « Settings: Webhooks », vous pourrez ajouter un webhook qui appelle cette URL uniquement lorsque des branches sont créées, mises à jour ou supprimées.

Ensuite, Jenkins doit gérer quelques secrets
-----

Jenkins devra connaître les secrets suivants :

* Notre jeton de sécurité pour l'API de DigitalOcean.
* L'UUID de notre grappe DigitalOcean.
* Notre nom d'utilisateur du Docker Hub.
* Notre mot de passe du Docker Hub.

Tous ces renseignements sont très sensibles et, pour cela, Jenkins, comme tout autre système d'intégration continue, utilise la _gestion des secrets_, que Jenkins appelle « credentials ». Voici comment cela fonctionne :

* Dans Jenkins, allez à la page des identifiants, à /credentials/store/system/.
* Utilisez « Global credentials » si vous voulez que vos identifiants soient accessibles à toutes les tâches de vos serveurs. Vous pouvez aussi limiter l'accès à vos identifiants, ce qui dépasse le cadre de cet article.
* Une fois dans la page « Global credentials », vous pouvez ajouter les identifiants dont vous avez besoin, puis y accéder à partir de n'importe laquelle de vos tâches Jenkins.
