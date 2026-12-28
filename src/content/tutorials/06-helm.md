---
title:
  en: "Introducing Helm"
  fr: "Présentation de Helm"
post: 2020-04-22
step: 6
permalink: /kubernetes/06-helm
---

<!-- lang: en -->

I normally don't like using too many different software products that need installing,  maintaining, and understanding; they often complicate things. **Helm**, however, is different, and for me fills a real need for Kubernetes deployments in these major ways:

First, by abstracting away the complexities of a deployment: at first, Kubernetes overwhelmed me by requiring a half-dozen yaml files to deploy a single application. Each of these files represents a resource with its own Kubernetes-specific jargon. Updating these resources can be done independently; whereas the way I think of an application is as a whole. Enter [Helm](https://helm.sh), which can package all the resources necessary for an application within what Helm calls a **chart**.

Also, Helm allows developers to share application charts; you can use any the [charts supported by Helm](https://github.com/helm/charts/tree/master/stable) or create your own.

<!-- lang: fr -->

Normalement, je n'aime pas utiliser trop de logiciels différents qu'il faut installer, entretenir et comprendre; ils compliquent souvent les choses. **Helm**, cependant, est différent et répond, pour moi, à un vrai besoin pour les déploiements Kubernetes, principalement de ces façons :

D'abord, en faisant abstraction des complexités d'un déploiement : au début, Kubernetes me dépassait en exigeant une demi-douzaine de fichiers YAML pour déployer une seule application. Chacun de ces fichiers représente une ressource avec son propre jargon propre à Kubernetes. La mise à jour de ces ressources peut se faire indépendamment, alors que je conçois plutôt une application comme un tout. C'est là qu'intervient [Helm](https://helm.sh), qui peut regrouper toutes les ressources nécessaires à une application dans ce que Helm appelle un **chart**.

De plus, Helm permet aux développeurs de partager des charts d'applications; vous pouvez utiliser n'importe lequel des [charts pris en charge par Helm](https://github.com/helm/charts/tree/master/stable) ou créer le vôtre.
