---
title:
  en: "Next Steps"
  fr: "Prochaines étapes"
post: 2020-04-22
step: 16
permalink: /kubernetes/16-next-steps
---

<!-- lang: en -->

We're nearing the end of our exciting journey with Kubernetes... for now. Let's see how we did with the success criteria we set up [at the onset of this tutorial](/en/blog/2020-04-22/kubernetes/):

* **Minimal vendor lock-in**. Check. Although certain of our custom scripts are DigitalOcean-specific, our underlying application structure uses standard Docker and Kubernetes, not vendor-specific solutions.
* **Deployment of Drupal alongside other applications**. Check. We have deployed Drupal alongside Jenkins.
* **Secret management**. Meh. Although we are storing secrets such as the Jenkins password, we did not yet delve into how this works or how to add your own.
* **LetsEncrypt**. Check. All our sites are accesible using wildcard subdomains and Let's Encrypt-backed "set-it-and-forget-it" https.
* **Volumes**. Meh. Although we are using volumes for our Drupal sites and our Jenkins setup (type `kubectl get pvc` to see your volumes), we have not yet fully explored how these work or how they tie into the structure of our Kubernetes cluster.
* **Automation of incremental deployments**. Nope. We have not yet touched this at all. That will be for next time.
* **Easy local development**. Check. Although we haven't looked at it directly, I would recommend you play around with the [Dcycle Drupal Starterkit](https://github.com/dcycle/starterkit-drupalsite/issues), which we easily deployed, and which we used as a basis for our application's Docker image.
* **Branch staging environments**: Meh. Although all the pieces of the puzzle are in place, we still haven't managed to get to a point where a new or updated GitHub branches triggers a new environment; and a deleted branch triggers an environment to be deleted.

Next steps
-----

In the next installment of this series, which will be released _when it's ready_, we will delve more into:

* Secrets management on the cluster.
* Volumes and how they work.
* Automation of incremental deployments.
* Branch staging environments.

Until then, I hope your confinement is allowing you some time play around with Kubernetes!

<!-- lang: fr -->

Nous approchons de la fin de notre passionnant voyage avec Kubernetes... pour l'instant. Voyons comment nous nous en sommes tirés par rapport aux critères de réussite que nous avons établis [au début de ce tutoriel](/fr/blogue/2020-04-22/kubernetes/) :

* **Dépendance minimale envers un fournisseur**. Réussi. Bien que certains de nos scripts sur mesure soient propres à DigitalOcean, la structure sous-jacente de notre application utilise Docker et Kubernetes de façon standard, et non des solutions propres à un fournisseur.
* **Déploiement de Drupal aux côtés d'autres applications**. Réussi. Nous avons déployé Drupal aux côtés de Jenkins.
* **Gestion des secrets**. Bof. Bien que nous stockions des secrets comme le mot de passe de Jenkins, nous n'avons pas encore exploré comment cela fonctionne ni comment ajouter les vôtres.
* **LetsEncrypt**. Réussi. Tous nos sites sont accessibles au moyen de sous-domaines génériques et d'un HTTPS fourni par Let's Encrypt dont on n'a plus à s'occuper.
* **Volumes**. Bof. Bien que nous utilisions des volumes pour nos sites Drupal et notre installation de Jenkins (tapez `kubectl get pvc` pour voir vos volumes), nous n'avons pas encore pleinement exploré comment ils fonctionnent ni comment ils s'intègrent à la structure de notre grappe Kubernetes.
* **Automatisation des déploiements incrémentiels**. Non. Nous n'y avons pas touché du tout. Ce sera pour la prochaine fois.
* **Développement local facile**. Réussi. Bien que nous ne l'ayons pas examiné directement, je vous recommande de jouer avec le [Dcycle Drupal Starterkit](https://github.com/dcycle/starterkit-drupalsite/issues), que nous avons facilement déployé et que nous avons utilisé comme base pour l'image Docker de notre application.
* **Environnements de préproduction par branche** : Bof. Bien que toutes les pièces du casse-tête soient en place, nous n'avons pas encore réussi à faire en sorte qu'une branche GitHub nouvelle ou mise à jour déclenche la création d'un environnement, et qu'une branche supprimée déclenche la suppression d'un environnement.

Prochaines étapes
-----

Dans le prochain volet de cette série, qui sera publié _quand il sera prêt_, nous approfondirons :

* La gestion des secrets sur la grappe.
* Les volumes et leur fonctionnement.
* L'automatisation des déploiements incrémentiels.
* Les environnements de préproduction par branche.

D'ici là, j'espère que votre confinement vous laisse un peu de temps pour jouer avec Kubernetes!
