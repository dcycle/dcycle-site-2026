---
title:  "Deploying Drupal to Kubernetes, no previous knowledge required"
translated_title: "Déployer Drupal sur Kubernetes, sans connaissances préalables"
date: 2020-04-22T14:27:32.381Z
updated: 2022-11-06T14:27:32.381Z
id: 2020-04-22
tags:
  - blog
  - planet
permalink: /kubernetes/
redirect_from:
  - /blog/2020-04-22/kubernetes/
  - /blog/2020-04-09/
---

<!-- lang: en -->

Kubernetes is a way of deploying resilient, scalable applications to the cloud.

* **Resilient** because Kubernetes is designed to recover if something goes wrong.
* **Scalable** because with Kubernetes, your application is not linked to a single virtual machine (VM), but rather to a **cluster** of VMs which you can scale up or down transparently.

What Kubernetes is _not_ is a magic bullet. Before investing too much in Kubernetes, you are encouraged to read [“Let’s use Kubernetes!” Now you have 8 problems, by Itamar Turner-Trauring, Python Speed, March 4th, 2020](https://pythonspeed.com/articles/dont-need-kubernetes/).

In this article, we will create a Kubernetes cluster and deploy a minimum viable Drupal installation to it, with the following features (this list will be our success criteria at the end of this article):

* **Minimal vendor lock-in**: we will avoid vendor-specific resources such as database and volume storage where possible, prefering our own containers.
* **Deployment of Drupal alongside other applications**: we will deploy applications other than Drupal to demonstrate how your Drupal app can coexist nicely on a Kubernetes cluster.
* **Secret management**: Your Drupal application probably has _secrets_: environment-specific information such as API keys, or database passwords which should not be in the codebase. We will see how to manage these in Kubernetes.
* **LetsEncrypt**: We will serve our different cluster applications via HTTPS using an Nginx reverse proxy, with set-it-and-forget-it automatic certificate renewals.
* **Volumes**: Our Kubernetes applications will store their data in _volumes_ which can be backed up. In the case of Drupal, the MySQL database and the `/sites/default/files` directory will be on volumes. All application code will be on containers, as we will see later.
* **Automation of incremental deployments**: deployment should generally be as automated as possible; most modern applications see deployments to production several times daily. _In the context of this tutorial we are not recommending Kubernetes on production just yet, but rather to serve development environments; the performance and security concerns related to Kubernetes on production are outside the scope of this article, and frankly at the time of this writing I haven't yet used Kubernetes on production myself._
* **Easy local development**: although having a local version of Kubernetes is possible, it can make your laptop really, really hot. We will use Docker and docker-compose rather than Kubernetes to develop our code locally.
* **Branch staging environments**: we will spin up environments per GitHub branch and destroy the environments when the branch gets deleted.

Notice that I haven't gotten into the jargon of Kubernetes: nodes, pods, deployments, services; for me this has taken a while to get my head around, so my approach in this article will be to introduce concepts only as we need them. You can always refer to the **glossary** at the end of this article if you'd like quick definitions.

This tutorial is presented in several sections for your convenience:

* [Setup](https://blog.dcycle.com/kubernetes/01-setup)
* [Creating a cluster](https://blog.dcycle.com/kubernetes/02-create-cluster)
* [API, not GUI](https://blog.dcycle.com/kubernetes/03-api-not-gui)
* [Getting the latest Kubernetes YAML file](https://blog.dcycle.com/kubernetes/04-latest-yaml)
* [Interacting with Kubernetes](https://blog.dcycle.com/kubernetes/05-interacting)
* [Introducing Helm](https://blog.dcycle.com/kubernetes/06-helm)
* [Helm on Docker](https://blog.dcycle.com/kubernetes/07-helm-on-docker)
* [Install Drupal via Helm](https://blog.dcycle.com/kubernetes/08-drupal-helm)
* [Using a reverse-proxy ingress](https://blog.dcycle.com/kubernetes/09-ingress)
* [Configuring the reverse proxy](https://blog.dcycle.com/kubernetes/10-configure-reverse-proxy)
* [Letsencrypt](https://blog.dcycle.com/kubernetes/11-letsencrypt)
* [Customizing the Helm template](https://blog.dcycle.com/kubernetes/12-customize-helm-template)
* [Secure wildcard subdomains](https://blog.dcycle.com/kubernetes/13-secure-wildcard-subdomains)
* [Custom Docker images](https://blog.dcycle.com/kubernetes/14-custom-docker-images)
* [Jenkins](https://blog.dcycle.com/kubernetes/15-jenkins)
* [Next Steps](https://blog.dcycle.com/kubernetes/16-next-steps)
* [Glossary](https://blog.dcycle.com/kubernetes/glossary)
* [Resources](https://blog.dcycle.com/kubernetes/resources)

<!-- lang: fr -->

Kubernetes est une façon de déployer des applications résilientes et évolutives dans le nuage.

* **Résilientes** parce que Kubernetes est conçu pour se rétablir si quelque chose tourne mal.
* **Évolutives** parce qu'avec Kubernetes, votre application n'est pas liée à une seule machine virtuelle (VM), mais plutôt à une **grappe** (cluster) de VM que vous pouvez agrandir ou réduire de façon transparente.

Ce que Kubernetes _n'est pas_, c'est une solution miracle. Avant de trop investir dans Kubernetes, je vous encourage à lire [“Let’s use Kubernetes!” Now you have 8 problems, par Itamar Turner-Trauring, Python Speed, 4 mars 2020](https://pythonspeed.com/articles/dont-need-kubernetes/).

Dans cet article, nous créerons une grappe Kubernetes et y déploierons une installation Drupal minimale viable, avec les caractéristiques suivantes (cette liste constituera nos critères de réussite à la fin de l'article) :

* **Dépendance minimale envers un fournisseur** : nous éviterons autant que possible les ressources propres à un fournisseur, comme les bases de données et le stockage de volumes, et préférerons nos propres conteneurs.
* **Déploiement de Drupal aux côtés d'autres applications** : nous déploierons des applications autres que Drupal pour montrer comment votre application Drupal peut bien cohabiter sur une grappe Kubernetes.
* **Gestion des secrets** : votre application Drupal a probablement des _secrets_ : des renseignements propres à l'environnement, comme des clés d'API ou des mots de passe de base de données, qui ne devraient pas être dans le code. Nous verrons comment les gérer dans Kubernetes.
* **LetsEncrypt** : nous servirons les différentes applications de notre grappe par HTTPS avec un proxy inverse Nginx, et un renouvellement automatique des certificats dont on n'a plus à s'occuper.
* **Volumes** : nos applications Kubernetes stockeront leurs données dans des _volumes_ qui peuvent être sauvegardés. Dans le cas de Drupal, la base de données MySQL et le répertoire `/sites/default/files` seront sur des volumes. Tout le code applicatif sera dans des conteneurs, comme nous le verrons plus loin.
* **Automatisation des déploiements incrémentiels** : le déploiement devrait généralement être aussi automatisé que possible; la plupart des applications modernes sont déployées en production plusieurs fois par jour. _Dans le contexte de ce tutoriel, nous ne recommandons pas encore Kubernetes en production, mais plutôt pour servir des environnements de développement; les questions de performance et de sécurité liées à Kubernetes en production dépassent le cadre de cet article et, franchement, au moment d'écrire ces lignes, je n'ai pas encore utilisé Kubernetes en production moi-même._
* **Développement local facile** : bien qu'il soit possible d'avoir une version locale de Kubernetes, cela peut faire vraiment, vraiment chauffer votre portable. Nous utiliserons Docker et docker-compose plutôt que Kubernetes pour développer notre code localement.
* **Environnements de préproduction par branche** : nous créerons des environnements pour chaque branche GitHub et les détruirons lorsque la branche sera supprimée.

Remarquez que je n'ai pas abordé le jargon de Kubernetes : nœuds (nodes), pods, déploiements, services; il m'a fallu un certain temps pour bien le comprendre, et mon approche dans cet article sera donc de n'introduire les concepts que lorsque nous en aurons besoin. Vous pouvez toujours consulter le **glossaire** à la fin de cet article si vous voulez des définitions rapides.

Ce tutoriel est présenté en plusieurs sections pour votre commodité (les sections sont en anglais) :

* [Mise en place](https://blog.dcycle.com/kubernetes/01-setup)
* [Créer une grappe](https://blog.dcycle.com/kubernetes/02-create-cluster)
* [L'API, pas l'interface graphique](https://blog.dcycle.com/kubernetes/03-api-not-gui)
* [Obtenir le plus récent fichier YAML de Kubernetes](https://blog.dcycle.com/kubernetes/04-latest-yaml)
* [Interagir avec Kubernetes](https://blog.dcycle.com/kubernetes/05-interacting)
* [Présentation de Helm](https://blog.dcycle.com/kubernetes/06-helm)
* [Helm sur Docker](https://blog.dcycle.com/kubernetes/07-helm-on-docker)
* [Installer Drupal avec Helm](https://blog.dcycle.com/kubernetes/08-drupal-helm)
* [Utiliser un ingress comme proxy inverse](https://blog.dcycle.com/kubernetes/09-ingress)
* [Configurer le proxy inverse](https://blog.dcycle.com/kubernetes/10-configure-reverse-proxy)
* [Letsencrypt](https://blog.dcycle.com/kubernetes/11-letsencrypt)
* [Personnaliser le gabarit Helm](https://blog.dcycle.com/kubernetes/12-customize-helm-template)
* [Sous-domaines génériques sécurisés](https://blog.dcycle.com/kubernetes/13-secure-wildcard-subdomains)
* [Images Docker sur mesure](https://blog.dcycle.com/kubernetes/14-custom-docker-images)
* [Jenkins](https://blog.dcycle.com/kubernetes/15-jenkins)
* [Prochaines étapes](https://blog.dcycle.com/kubernetes/16-next-steps)
* [Glossaire](https://blog.dcycle.com/kubernetes/glossary)
* [Ressources](https://blog.dcycle.com/kubernetes/resources)
