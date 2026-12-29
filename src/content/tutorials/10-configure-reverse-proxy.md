---
title:
  en: "Configuring the traffic cop"
  fr: "Configurer l'agent de circulation"
post: 2020-04-22
step: 10
permalink: /kubernetes/10-configure-reverse-proxy
---

<!-- lang: en -->

At this point you should set up a domain name to resolve to your public IP address using wildcard subdomains, meaning that this.example.com, and-this.example.com, and-effectively-anything.example.com all load the same IP (of course, use your own domain rather than example.com.).

If you are using Namecheap, for example, you can follow [these instructions](https://www.namecheap.com/support/knowledgebase/article.aspx/597/2237/how-can-i-set-up-a-catchall-wildcard-subdomain), however don't do a redirect, head straight to the advanced features. In all cases, you'll want to create an A record for your domain which points "*" (which means wildcard subdomains) to to the public IP of your Nginx ingress, so your entry will look like this (use your reverse proxy's external ip instead of 167.172.10.117):

| Record type   | Host    | Value              |
|---------------|---------|--------------------|
| A             | *       | 167.172.10.117     |

It will tell you that it can take up to 48 hours to propagate; in my experience it takes a few minutes:

    curl hello.example.com
    # default backend - 404
    curl world.example.com
    # default backend - 404

(We'll make sure they load up the correct applications later on in the article.)

<!-- lang: fr -->

À ce stade, vous devriez configurer un nom de domaine pour qu'il pointe vers votre adresse IP publique avec des sous-domaines génériques, ce qui signifie que this.example.com, and-this.example.com et and-effectively-anything.example.com chargent tous la même adresse IP (utilisez bien sûr votre propre domaine plutôt qu'example.com).

Si vous utilisez Namecheap, par exemple, vous pouvez suivre [ces instructions](https://www.namecheap.com/support/knowledgebase/article.aspx/597/2237/how-can-i-set-up-a-catchall-wildcard-subdomain), mais ne faites pas de redirection; allez directement aux fonctions avancées. Dans tous les cas, vous devrez créer, pour votre domaine, un enregistrement A qui fait pointer « * » (c'est-à-dire les sous-domaines génériques) vers l'adresse IP publique de votre ingress Nginx; votre entrée ressemblera donc à ceci (utilisez l'adresse IP externe de votre proxy inverse au lieu de 167.172.10.117) :

| Type d'enregistrement | Hôte    | Valeur             |
|-----------------------|---------|--------------------|
| A                     | *       | 167.172.10.117     |

On vous dira que la propagation peut prendre jusqu'à 48 heures; d'après mon expérience, elle prend quelques minutes :

    curl hello.example.com
    # default backend - 404
    curl world.example.com
    # default backend - 404

(Nous nous assurerons plus loin dans l'article que ces adresses chargent les bonnes applications.)
