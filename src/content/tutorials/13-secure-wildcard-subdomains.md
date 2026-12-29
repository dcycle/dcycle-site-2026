---
title:
  en: "Accessing our Drupal site via Nginx and Letsencrypt"
  fr: "Accéder à notre site Drupal avec Nginx et Letsencrypt"
post: 2020-04-22
step: 13
permalink: /kubernetes/13-secure-wildcard-subdomains
---

<!-- lang: en -->

We still do not have access to our Drupal site, though. Because we have set up wildcard subdomains to point to our server, above, we can decide on any subdomain to load our Drupal site.

Let's choose kube-drupal.example.com.

The ingress and appropriate certificates requires some YAML files for configuration, where we tell Kubernetes, say, that kube-drupal.example.com should load up our Drupal instance. However in our case, recall that one of our success criteria is branch staging environments, meaning that we'll need to update our YAML files on the fly depending on which branches are created and deleted in our codebase. So we can't hard-code them. Instead, we'll use YAML templates. Thankfully, we already know Helm, and YAML templates are exactly what Helm does.

Instead of walking you through the process, you can head back to your local copy of Dcycle Kube Helper you downloaded earlier. Now, copy the entire contents of ./unversioned-examples to ./unversioned and modify them with your own information: in addition to your email in the ./unversioned/email file, these files should be present:

    # unversioned/domains/kube-drupal.example.com
    SERVICE=my-first-vanilla-drupal
    PORT=80
    DOMAIN_PATH=/

Remove all other example files from ./unversioned/domains.

Unless you're feeling like a cowboy, keep the ./unversioned/other file and make sure it contains:

    STAGING=true

Once this is all done, run:

    ./scripts/apply.sh

This will set up your ingress and your Letsencrypt certificates.

Even after you see the "All done!" message, this takes a while to warm up; you can follow progress by running:

    kubectl describe certificate my-https-secret

In the "message" section, after a few minutes, it should say: "Certificate is up to date and has not expired".

You will be able to load your domains (say, kube-drupal.example.com) in a browser but **for now, the certificate will not be valid** because it will be "Fake LE root X1" (staging) type certificate.

This is good thing, it means your logic works!

Once you can access your site(s) with an invalid HTTPS "Fake LE root X1" certificate, remove the /unversioned/other file altogether, or remove the line "STAGING=true" from it, and rerun:

    source ./scripts/apply.sh

Again, you can follow the progress of this by running:

    kubectl describe certificate my-https-secret

and looking at the "message" section:

* If you see something like 'Waiting for CertificateRequest "my-https-secret-2383316903" to complete', run the above command again.
* Once you see "Certificate is up to date and has not expired", everything is ready!

Within a few minutes, you should now be able to access your site securely with valid HTTPS certificate!

<!-- lang: fr -->

Nous n'avons toutefois toujours pas accès à notre site Drupal. Comme nous avons configuré, plus haut, des sous-domaines génériques qui pointent vers notre serveur, nous pouvons choisir n'importe quel sous-domaine pour charger notre site Drupal.

Choisissons kube-drupal.example.com.

L'ingress et les certificats appropriés nécessitent des fichiers YAML de configuration, où nous indiquons à Kubernetes, par exemple, que kube-drupal.example.com devrait charger notre instance de Drupal. Dans notre cas, rappelez-vous toutefois que l'un de nos critères de réussite est d'avoir des environnements de préproduction par branche, ce qui signifie que nous devrons mettre à jour nos fichiers YAML à la volée selon les branches créées et supprimées dans notre code. Nous ne pouvons donc pas les coder en dur. Nous utiliserons plutôt des gabarits YAML. Heureusement, nous connaissons déjà Helm, et les gabarits YAML sont exactement ce que fait Helm.

Au lieu de vous guider pas à pas, je vous invite à retourner à votre copie locale de Dcycle Kube Helper, téléchargée plus tôt. Copiez maintenant tout le contenu de ./unversioned-examples dans ./unversioned et modifiez-le avec vos propres renseignements : en plus de votre courriel dans le fichier ./unversioned/email, ces fichiers devraient être présents :

    # unversioned/domains/kube-drupal.example.com
    SERVICE=my-first-vanilla-drupal
    PORT=80
    DOMAIN_PATH=/

Retirez tous les autres fichiers d'exemple de ./unversioned/domains.

À moins de vous sentir l'âme d'un cowboy, conservez le fichier ./unversioned/other et assurez-vous qu'il contient :

    STAGING=true

Une fois tout cela fait, exécutez :

    ./scripts/apply.sh

Cela mettra en place votre ingress et vos certificats Letsencrypt.

Même après l'affichage du message « All done! », il faut un certain temps pour que tout se mette en route; vous pouvez suivre la progression en exécutant :

    kubectl describe certificate my-https-secret

Dans la section « message », après quelques minutes, vous devriez lire : « Certificate is up to date and has not expired ».

Vous pourrez charger vos domaines (par exemple kube-drupal.example.com) dans un navigateur, mais **pour l'instant, le certificat ne sera pas valide**, car ce sera un certificat de type « Fake LE root X1 » (préproduction).

C'est une bonne chose : cela signifie que votre logique fonctionne!

Une fois que vous pouvez accéder à votre ou vos sites avec un certificat HTTPS non valide « Fake LE root X1 », supprimez complètement le fichier /unversioned/other, ou retirez-en la ligne « STAGING=true », et exécutez de nouveau :

    source ./scripts/apply.sh

Encore une fois, vous pouvez suivre la progression en exécutant :

    kubectl describe certificate my-https-secret

et en regardant la section « message » :

* Si vous voyez quelque chose comme « Waiting for CertificateRequest "my-https-secret-2383316903" to complete », exécutez de nouveau la commande ci-dessus.
* Une fois que vous voyez « Certificate is up to date and has not expired », tout est prêt!

En quelques minutes, vous devriez maintenant pouvoir accéder à votre site de façon sécurisée avec un certificat HTTPS valide!
