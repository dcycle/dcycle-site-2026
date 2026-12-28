---
title:  "When not to use Drupal"
translated_title: "Quand ne pas utiliser Drupal"
date:   2016-10-02
tags:
  - planet
  - blog
id: 2016-10-02
permalink: /blog/2016-10-02/when-not-to-use-drupal/
redirect_from:
  - /blog/2016-10-02/
---

<!-- lang: en -->

Unless you work exclusively with Drupal developers, you might be hearing some criticism of the Drupal community, among them:

 * We are almost cult-like in our devotion to Drupal;
 * maintenance and hosting are expensive;
 * Drupal is really complicated;
 * we tend to be biased toward Drupal as a solution to any problem (the [law of the instrument](https://en.wikipedia.org/wiki/Law_of_the_instrument)).

It is true that Drupal is a great solution in many cases; and I love Drupal and the Drupal community.

But we can only grow by getting off the Drupal island, and being open to objectively assess whether or not Drupal is right solution for a given use case and a given client.

> "if you love something, set it free" —Unknown origin.

Case study: the Dcycle blog
-----

I have built my entire career on Drupal, and I have been accused (with reason) several times of being biased toward Drupal; in 2016 I am making a conscious effort to be open to other technologies and assess my commitment to Drupal more objectively.

The result has been that I now tend to use Drupal for what it's good at, data-heavy web applications with user-supplied content. However, I have integrated other technologies to my toolbox: among them [node.js](https://nodejs.org/en/) for real-time websocket communication, and [Jekyll](http://jekyllrb.com) for sites that don't need to be dynamic on the server-side. In fact, these technologies can be used alongside Drupal to create a great ecosystem.

[My blog](http://blog.dcycle.com) has looked like this for quite some time:

<img alt="Very ugly design." src="http://blog.dcycle.com/assets/img/ugh.png" />

It seemed to be time to refresh it. My goals were:

 * Keeping the same paths and path aliases to all posts, for example `blog/96/catching-watchdog-errors-your-simpletests` and `blog/96` and `node/96` should all [redirect to the same page](http://blog.dcycle.com/blog/96/catching-watchdog-errors-your-simpletests);
 * Keep comment functionality;
 * Apply an open-source theme with minimal changes;
 * It should be easy for myself to add articles using the [markdown syntax](https://guides.github.com/features/mastering-markdown/);
 * There should be a contact form.

My knee-jerk reaction would have been to build a Drupal 8 site, but looking at my requirements objectively, I realized that:

 * Comments can easily be exported to [Disqus](https://disqus.com) using the [Disqus Migrate](https://www.drupal.org/project/disqus_migrate) module;
 * For my contact form I can use [formspree.io](https://formspree.io/);
 * Other than the above, there is no user-generated content;
 * Upgrading my blog between major versions every few years is a problem with Drupal;
 * Security updates and hosting require a lot of resources;
 * Backups of the database and files need to be tested every so often, which also requires resources.

I eventually settled on moving this blog away from Drupal toward [Jekyll](http://jekyllrb.com), a static website generator which has the following advantages over Drupal for my use case:

 * What is actually publicly available is static HTML, ergo no security updates;
 * Because of its simplicity, testing backups is super easy;
 * My site can be hosted on GitHub using GitHub pages for free (~~although HTTPS is not supported yet for custom domain names~~ Github pages now supports secure HTTPS via Let's encrypt);
 * All content and structure is stored in my git repo, so adding a blog post is as simple as adding a file to my git repo;
 * No PHP, no MySQL, just plain HTML and CSS: my blog now feels lightning fast;
 * Existing free and open-source templates are more plentiful for Jekyll than for Drupal, and if I can't find what I want, it is easier to convert an HTML template to Jekyll than it is to convert it to Drupal (for me anyway).
 * Jekyll offers plugins for all of my project's needs, including the [Jekyll Redirect Form](https://github.com/jekyll/jekyll-redirect-from) gem to define several paths for a single piece of content, including a canonical URL (permalink).

In a nutshell, Jekyll works by regenerating an entirely new static website every time a change is made to underlying structured data, and putting the result in a subdirectory called `_site`. All content and layout is structured in the directory hierarchy, and no database is used.

Exporting content from Drupal to Jekyll
-----

Depending on the complexity of your content, this will likely be the longest part of your migration, and will necessitate some trial and error. For the technical details of my own migration, see my blog post [Migrating content from Drupal to Jekyll](http://blog.dcycle.com/blog/2016-09-30/migrating-drupal-jekyll/).

What I learned
-----

I set out with the goal of performing the entire migration in less than a few days, and I managed to do so, all the while learning more about Jekyll. I decided to spend as little time as possible on the design, instead reusing brianmaierjr's open-source [Long Haul Jekyll theme](https://github.com/brianmaierjr/long-haul). I estimate that I have managed to perform the migration to Jekyll in about 1/5th the time it would have taken me to migrate to Drupal 8, and I'm saving on hosting and maintenance as well. Some of my clients are interested in this approach as well, and are willing to trade an administrative backend for a large reduction in risk and cost.

So how do users enter content?
-----

Being the only person who updates this blog, I am confortable adding my content (text and images) as files in Github, but most non-technical users will prefer a backend. A few notes on this:

 * First, I have noticed that even though it is possible for clients to modify their Drupal site, many actually do not;
 * Many editors consider the Drupal backend to be very user-unfriendly to begin with, and may be willing instead of it to accept the technical Github interface and a little training if it saves them development time.
 * I see a big future for Jekyll frontends such as <a href="http://prose.io/">Prose.io</a> which provide a neat editing interface (including image insertion) for editors of Jekyll sites hosted on GitHub.

Conclusion
-----

I am not advocating replacing your Drupal sites with Jekyll, but in some cases we may benefit as a community by adding tools other than the [proverbial hammer](https://en.wikipedia.org/wiki/Law_of_the_instrument) to our toolbox.

Static site generators such as Jekyll are one example of this, and with the interconnected web, making use of Drupal for what it's good at will be, in the long term, good for Drupal, our community, our clients, and ourselves as developers

<!-- lang: fr -->

À moins de travailler exclusivement avec des développeurs Drupal, vous entendez peut-être certaines critiques de la communauté Drupal, notamment :

 * Notre dévotion à Drupal tient presque de la secte;
 * la maintenance et l'hébergement coûtent cher;
 * Drupal est vraiment compliqué;
 * nous avons tendance à être biaisés en faveur de Drupal comme solution à tout problème (la [loi de l'instrument](https://en.wikipedia.org/wiki/Law_of_the_instrument)).

Il est vrai que Drupal est une excellente solution dans bien des cas; et j'adore Drupal et la communauté Drupal.

Mais nous ne pouvons grandir qu'en quittant l'île Drupal, et en étant ouverts à évaluer objectivement si Drupal est ou non la bonne solution pour un cas d'utilisation et un client donnés.

> « si vous aimez quelque chose, laissez-le partir » —Origine inconnue.

Étude de cas : le blogue de Dcycle
-----

J'ai bâti toute ma carrière sur Drupal, et on m'a accusé (avec raison) plusieurs fois d'être biaisé en faveur de Drupal; en 2016, je fais un effort conscient pour être ouvert à d'autres technologies et évaluer plus objectivement mon engagement envers Drupal.

Le résultat est que j'ai maintenant tendance à utiliser Drupal pour ce qu'il fait bien, soit des applications web riches en données avec du contenu fourni par les utilisateurs. J'ai toutefois intégré d'autres technologies à ma boîte à outils, dont [node.js](https://nodejs.org/en/) pour la communication websocket en temps réel, et [Jekyll](http://jekyllrb.com) pour les sites qui n'ont pas besoin d'être dynamiques côté serveur. En fait, ces technologies peuvent être utilisées avec Drupal pour créer un excellent écosystème.

[Mon blogue](http://blog.dcycle.com) a eu cette apparence pendant un bon moment :

<img alt="Design très laid." src="http://blog.dcycle.com/assets/img/ugh.png" />

Il semblait temps de le rafraîchir. Mes objectifs étaient :

 * Garder les mêmes chemins et alias de chemin pour tous les articles; par exemple, `blog/96/catching-watchdog-errors-your-simpletests`, `blog/96` et `node/96` devraient tous [rediriger vers la même page](http://blog.dcycle.com/blog/96/catching-watchdog-errors-your-simpletests);
 * Garder la fonctionnalité de commentaires;
 * Appliquer un thème à code source ouvert avec un minimum de changements;
 * Il devrait être facile pour moi d'ajouter des articles avec la [syntaxe markdown](https://guides.github.com/features/mastering-markdown/);
 * Il devrait y avoir un formulaire de contact.

Mon premier réflexe aurait été de construire un site Drupal 8, mais en regardant objectivement mes exigences, j'ai réalisé que :

 * Les commentaires peuvent facilement être exportés vers [Disqus](https://disqus.com) avec le module [Disqus Migrate](https://www.drupal.org/project/disqus_migrate);
 * Pour mon formulaire de contact, je peux utiliser [formspree.io](https://formspree.io/);
 * À part cela, il n'y a pas de contenu généré par les utilisateurs;
 * Mettre à niveau mon blogue d'une version majeure à l'autre toutes les quelques années est un problème avec Drupal;
 * Les mises à jour de sécurité et l'hébergement demandent beaucoup de ressources;
 * Les sauvegardes de la base de données et des fichiers doivent être testées de temps en temps, ce qui demande aussi des ressources.

J'ai finalement décidé de faire passer ce blogue de Drupal à [Jekyll](http://jekyllrb.com), un générateur de sites web statiques qui a les avantages suivants sur Drupal pour mon cas d'utilisation :

 * Ce qui est réellement accessible au public est du HTML statique, donc pas de mises à jour de sécurité;
 * En raison de sa simplicité, tester les sauvegardes est très facile;
 * Mon site peut être hébergé gratuitement sur GitHub avec GitHub pages (~~bien que HTTPS ne soit pas encore pris en charge pour les noms de domaine personnalisés~~ Github pages prend maintenant en charge HTTPS sécurisé avec Let's encrypt);
 * Tout le contenu et la structure sont stockés dans mon dépôt git; ajouter un article de blogue est donc aussi simple que d'ajouter un fichier à mon dépôt git;
 * Pas de PHP, pas de MySQL, juste du HTML et du CSS : mon blogue semble maintenant rapide comme l'éclair;
 * Il existe plus de gabarits gratuits et à code source ouvert pour Jekyll que pour Drupal et, si je ne trouve pas ce que je veux, il est plus facile de convertir un gabarit HTML pour Jekyll que pour Drupal (pour moi, en tout cas).
 * Jekyll offre des plugins pour tous les besoins de mon projet, dont le gem [Jekyll Redirect Form](https://github.com/jekyll/jekyll-redirect-from) pour définir plusieurs chemins pour un seul élément de contenu, y compris une URL canonique (permalink).

En résumé, Jekyll fonctionne en régénérant un site web statique entièrement nouveau chaque fois que les données structurées sous-jacentes changent, et en plaçant le résultat dans un sous-répertoire nommé `_site`. Tout le contenu et la mise en page sont structurés dans la hiérarchie de répertoires, et aucune base de données n'est utilisée.

Exporter le contenu de Drupal à Jekyll
-----

Selon la complexité de votre contenu, ce sera probablement la partie la plus longue de votre migration, et elle demandera des essais et erreurs. Pour les détails techniques de ma propre migration, voir mon article [Migrer du contenu de Drupal à Jekyll](http://blog.dcycle.com/blog/2016-09-30/migrating-drupal-jekyll/).

Ce que j'ai appris
-----

Je m'étais donné pour objectif d'effectuer toute la migration en moins de quelques jours, et j'y suis parvenu, tout en en apprenant davantage sur Jekyll. J'ai décidé de passer le moins de temps possible sur le design, en réutilisant plutôt le [thème Jekyll Long Haul](https://github.com/brianmaierjr/long-haul), à code source ouvert, de brianmaierjr. J'estime avoir réussi la migration vers Jekyll en environ un cinquième du temps qu'il m'aurait fallu pour migrer vers Drupal 8, et j'économise aussi sur l'hébergement et la maintenance. Certains de mes clients s'intéressent également à cette approche, et sont prêts à échanger une interface d'administration contre une forte réduction des risques et des coûts.

Comment les utilisateurs saisissent-ils donc du contenu?
-----

Comme je suis la seule personne à mettre à jour ce blogue, je suis à l'aise d'ajouter mon contenu (texte et images) sous forme de fichiers dans Github, mais la plupart des utilisateurs non techniques préféreront une interface d'administration. Quelques notes à ce sujet :

 * D'abord, j'ai remarqué que même si les clients peuvent modifier leur site Drupal, beaucoup ne le font pas;
 * De nombreux éditeurs trouvent déjà l'interface d'administration de Drupal très peu conviviale, et pourraient être prêts à accepter à la place l'interface technique de Github et un peu de formation si cela leur fait économiser du temps de développement.
 * Je vois un bel avenir pour des interfaces pour Jekyll comme <a href="http://prose.io/">Prose.io</a>, qui offrent une belle interface d'édition (y compris l'insertion d'images) aux éditeurs de sites Jekyll hébergés sur GitHub.

Conclusion
-----

Je ne préconise pas de remplacer vos sites Drupal par Jekyll, mais dans certains cas, nous pourrions tirer profit, comme communauté, de l'ajout d'outils autres que le [marteau proverbial](https://en.wikipedia.org/wiki/Law_of_the_instrument) à notre boîte à outils.

Les générateurs de sites statiques comme Jekyll en sont un exemple et, avec un web interconnecté, utiliser Drupal pour ce qu'il fait bien sera, à long terme, bon pour Drupal, notre communauté, nos clients, et nous-mêmes comme développeurs
