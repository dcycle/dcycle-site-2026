---
title:
  en: "Create a Kubernetes cluster"
  fr: "Créer une grappe Kubernetes"
post: 2020-04-22
step: 2
permalink: /kubernetes/02-create-cluster
---

<!-- lang: en -->

Let's use [DigitalOcean](https://www.digitalocean.com) to create our Kubernetes cluster in the cloud. Create an account and fill in your billing information, then log into the dashboard.

Once on the dashboard:

* Click the "Manage" > "Kubernetes" tab, then "Create a Kubernetes cluster".
* Select a region, and, in Cluster Capacity use two (2) nodes instead of the default 3 (leave other default values intact). Kubernetes Nodes are Virtual Machines (VMs) that make up the cluster. Your application does not interact directly with these nodes; they exist to provide the amount of computing power we need, and the abstraction layer we crave.
* Choose the node pool name "kubernetes-tutorial-node-pool" and the name "kubernetes-tutorial" and click "Create cluster".

(You can leave the other parameters at their default values.)

This takes a few minutes, but do not rest quite yet, we have other tasks to complete while the cluster is being set up. Read on!

<!-- lang: fr -->

Utilisons [DigitalOcean](https://www.digitalocean.com) pour créer notre grappe Kubernetes dans le nuage. Créez un compte et entrez vos renseignements de facturation, puis connectez-vous au tableau de bord.

Une fois dans le tableau de bord :

* Cliquez sur l'onglet « Manage » > « Kubernetes », puis sur « Create a Kubernetes cluster ».
* Sélectionnez une région et, dans « Cluster Capacity », utilisez deux (2) nœuds au lieu des 3 par défaut (laissez les autres valeurs par défaut telles quelles). Les nœuds Kubernetes sont les machines virtuelles (VM) qui composent la grappe. Votre application n'interagit pas directement avec ces nœuds; ils existent pour fournir la puissance de calcul dont nous avons besoin et la couche d'abstraction dont nous rêvons.
* Choisissez le nom de groupe de nœuds (node pool) « kubernetes-tutorial-node-pool » et le nom « kubernetes-tutorial », puis cliquez sur « Create cluster ».

(Vous pouvez laisser les autres paramètres à leurs valeurs par défaut.)

Cela prend quelques minutes, mais ne vous reposez pas tout de suite : nous avons d'autres tâches à accomplir pendant la mise en place de la grappe. Poursuivez votre lecture!
