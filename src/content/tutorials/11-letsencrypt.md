---
title:
  en: "Let's encrypt"
  fr: "Let's Encrypt"
post: 2020-04-22
step: 11
permalink: /kubernetes/11-letsencrypt
---

<!-- lang: en -->

Recall that one of our success criteria from the beginning of this article is set-it-and-forget-it Let's Encrypt HTTPS encryption for all our domains. The goal here is to automatically generate, and renew, encryption certificates, for our domains, with zero manual steps.

We will use the [cert-manager](https://cert-manager.io/docs/getting-started/) as in [this script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-cert-manager.sh)

    ./scripts/install-cert-manager.sh

Note that we have not yet generated certificates; we just installed the tools necessary to automate HTTPS access to our environments. We'll use these later on.

<!-- lang: fr -->

Rappelez-vous que l'un de nos critères de réussite, depuis le début de cet article, est un chiffrement HTTPS Let's Encrypt dont on n'a plus à s'occuper pour tous nos domaines. Le but ici est de générer et de renouveler automatiquement les certificats de chiffrement de nos domaines, sans aucune étape manuelle.

Nous utiliserons [cert-manager](https://cert-manager.io/docs/getting-started/), comme dans [ce script](https://github.com/dcycle/dcycle-kube-helper/blob/master/scripts/install-cert-manager.sh) :

    ./scripts/install-cert-manager.sh

Notez que nous n'avons pas encore généré de certificats; nous avons seulement installé les outils nécessaires pour automatiser l'accès HTTPS à nos environnements. Nous les utiliserons plus tard.
