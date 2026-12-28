---
title:
  en: "Glossary"
  fr: "Glossaire"
post: 2020-04-22
permalink: /kubernetes/glossary
---

<!-- lang: en -->

* **Application**: A running application on your Kubernetes cluster, such as Drupal or Jenkins.
* **Chart**: Seel "Helm chart".
* **Context**: A Kubernetes cluster with which we are currently interacting.
* **Cluster**: A pool of Kubernetes resources such as volumes and nodes.
* **ClusterIP**: A visibility method for a service whereby only other services within the cluster can see it. This is useful if all traffic from the outside passes through a reverse proxy, for example.
* **Container**: a relatively isolated environment which acts like a virtual machine.
* **Docker**: allows the easy management of containers.
* **Docker-compose**: tie in containers, networks, and volumes into a running application.
* **Docker Desktop**: a packaged installation of Docker, Docker Compose, and kubectl for your laptop.
* **Helm**: an abstraction layer between you and Kubernetes, also often described as a package manager for Kubernetes.
* **Helm chart**: code which defines how to deploy a specific application via Helm.
* **Helm repo**: A collection of Helm charts.
* **Ingress**: A way for the outside world to access a Kubernetes cluster.
* **Image**: A template for docker containers.
* **Kubectl**: command-line tool to manage Kubernetes clusters.
* **Kubernetes**: abstraction layer between your application and your infrastructure.
* **Load balancer**: a type of ingress.
* **Node**: in the context of Kubernetes, a virtual machine which provides computing power; you do not normally interact directly with it.
* **Payload URL**: a public URL, often containing a security token, called by a webhook.
* **Persistent volume claim (PVC)**: a claim from an application on volume storage.
* **Pod**: an abstraction layer between any number of containers (in our tutorial we always use a single one) and the user of the containers. For example, if you need immense computing power and redundancy, you might have a dozen identical containers, but you still interact with a single pod, the same way you would if you were interacting with a single container.
* **Registry**: storage for Docker images.
* **Release**: is an instance of a chart running in a Kubernetes cluster.
* **Reverse proxy**: a layer between a running application or group of applications (for example Kubernetes) and a user. The user interacts with the reverse proxy, which then interacts with the underlying application.
* **Service**: an abstraction of a container or list of containers.
* **Tiller**: a server component of Helm which was [removed as a dependency in version 3](https://helm.sh/docs/faq/#removal-of-tiller).
* **Webhook**: An url which is called by an application (for example GitHub) when something happens (for example a new branch is created).
* **Wildcard subdomains**: manage any number of domains such as a.example.com, b.example.com, c.example.com, without having to reconfigure them each time.
* **YAML**: standard formatting of structured information in a text file.

<!-- lang: fr -->

* **Application** : une application en cours d'exécution sur votre grappe Kubernetes, comme Drupal ou Jenkins.
* **Chart** : voir « Chart Helm ».
* **Contexte** : une grappe Kubernetes avec laquelle nous interagissons en ce moment.
* **Grappe (cluster)** : un ensemble de ressources Kubernetes, comme des volumes et des nœuds.
* **ClusterIP** : une méthode de visibilité d'un service selon laquelle seuls les autres services de la grappe peuvent le voir. C'est utile, par exemple, si toute la circulation provenant de l'extérieur passe par un proxy inverse.
* **Conteneur** : un environnement relativement isolé qui agit comme une machine virtuelle.
* **Docker** : permet de gérer facilement des conteneurs.
* **Docker-compose** : relie des conteneurs, des réseaux et des volumes en une application fonctionnelle.
* **Docker Desktop** : une installation prête à l'emploi de Docker, de Docker Compose et de kubectl pour votre portable.
* **Helm** : une couche d'abstraction entre vous et Kubernetes, souvent décrite aussi comme un gestionnaire de paquets pour Kubernetes.
* **Chart Helm** : du code qui définit comment déployer une application précise avec Helm.
* **Dépôt Helm (Helm repo)** : une collection de charts Helm.
* **Ingress** : une façon pour le monde extérieur d'accéder à une grappe Kubernetes.
* **Image** : un gabarit pour des conteneurs Docker.
* **Kubectl** : un outil en ligne de commande pour gérer des grappes Kubernetes.
* **Kubernetes** : une couche d'abstraction entre votre application et votre infrastructure.
* **Répartiteur de charge (load balancer)** : un type d'ingress.
* **Nœud (node)** : dans le contexte de Kubernetes, une machine virtuelle qui fournit de la puissance de calcul; normalement, vous n'interagissez pas directement avec elle.
* **URL de charge utile (Payload URL)** : une URL publique, contenant souvent un jeton de sécurité, appelée par un webhook.
* **Demande de volume persistant (persistent volume claim, PVC)** : une demande de stockage sur un volume faite par une application.
* **Pod** : une couche d'abstraction entre un nombre quelconque de conteneurs (dans notre tutoriel, nous en utilisons toujours un seul) et l'utilisateur des conteneurs. Par exemple, si vous avez besoin d'une immense puissance de calcul et de redondance, vous pourriez avoir une douzaine de conteneurs identiques, mais vous interagissez quand même avec un seul pod, comme vous le feriez avec un seul conteneur.
* **Registre** : un espace de stockage pour des images Docker.
* **Version (release)** : une instance d'un chart en cours d'exécution dans une grappe Kubernetes.
* **Proxy inverse** : une couche entre une application ou un groupe d'applications en cours d'exécution (par exemple Kubernetes) et un utilisateur. L'utilisateur interagit avec le proxy inverse, qui interagit ensuite avec l'application sous-jacente.
* **Service** : une abstraction d'un conteneur ou d'une liste de conteneurs.
* **Tiller** : un composant serveur de Helm qui a été [retiré des dépendances dans la version 3](https://helm.sh/docs/faq/#removal-of-tiller).
* **Webhook** : une URL appelée par une application (par exemple GitHub) lorsque quelque chose se produit (par exemple, une nouvelle branche est créée).
* **Sous-domaines génériques (wildcard)** : permettent de gérer un nombre quelconque de domaines, comme a.example.com, b.example.com, c.example.com, sans devoir les reconfigurer chaque fois.
* **YAML** : un format standard d'information structurée dans un fichier texte.
