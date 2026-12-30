---
title: The Revenge of Simple
translated_title: "La revanche de la simplicité"
date: 2021-07-19T14:43:30.853Z
id: 2021-07-19
image: patent-us34363a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2021-07-19/revenge-of-simple/
redirect_from:
  - /blog/2021-07-19/
  - /node/2021-07-19/
---

<!-- lang: en -->

All public websites work the same way; clients request a URL and, as a response, get some standard HTML, CSS, JavaScript and image files.

If you are building the next Tinder or Reddit or Yelp, things are a bit more complex. You need a database, security policies, user management, PHP or Node.js servers and so on. **If that is your case, this article is not for you!**

However, if all your traffic except content administrators is public and anonymous (that is, users don't create accounts), **you are throwing money down the drain if you are using a CMS like Drupal or Wordpress**.

### Wordpress, Drupal, Node.js: the wrong solution for the wrong problem

You are paying top dollar to develop, maintain, update, host and cache these incredibly complex and attack-prone systems (don't calculate your costs right now, it will depress you).

The _only reason you need these systems_ is to have a nice CMS-type backend, something like this:

![A simple backend interface with Wysiwyg](/assets/uploads/netlify-cms-backend.jpg "A simple backend interface with Wysiwyg")

Think about that:

* You're maintaining a 24/7/365 complex unversioned database
* You need to manage backups
* Because your setup is so inefficient, you need complex front-end caching if you have any volume of visitors
* You need to manage security updates for your CMS

**All that so that you can go in and have a Wysiwyg editor once a year.**

### How often do you use your administrative backend?

Whether you're the only editor of your website, making changes once a year; or there are ten of you making changes several times a day, **it simply is more cost-effective to use a modern client-side CMS**.

Simply put, you have two options:

* Host a CMS on a webserver available 24/7/365.
* Use your site editors' computers to power the CMS **only when they need it**.

Which do you think is cheapest?

### Yeah but I'm too invested in Wordpress/Node/Drupal. I can't change everything now

Bad news, Jack: Drupal, Wordpress and their ilk are constantly publishing security updates; and worse still: end-of-life advisories which force you to make major changes whether you like to or not.

* [Drupal 7 will reach end-of-life in November of 2023](https://www.drupal.org/psa-2022-02-23)
* [Drupal 8 end-of-life on November 2, 2021](https://www.drupal.org/psa-2021-2021-06-29)
* [Wordpress 5.6 PHP end life: How to upgrade to PHP 7](https://strategynewmedia.com/wordpress-php-end-life/)

(That's not a typo, by the way: Drupal 8 will reach end-of-life two years before Drupal 7.)

Now, take a long hard look at the above links. **You are running a business, I am willing to guarantee that you do not care about end-of-life advisories**.

### Pro tip: your competitors are moving to a much cheaper, better approach to manage public websites

While you are discussing end-of-life advisories, security updates and web hosting options with consultants,

* you are paying top dollar to web experts, **money which your competitors are investing into their business**.
* you are spending precious time on topics which have zero bearing on your business, **time which your competitors are spending on improving their products and services**.

### So what is this approach?

As a reputable, growing business, your front-end web solution needs to be:

* fully open source
* fully standards-based
* fully exempt from vendor lock-in
* fully customizable

The approach is called JAMstack, and top brands around the world are using it.

### How do I move to JAMstack?

You can hire a development team to move your properties to JAMstack, but at Dcycle we have found that most businesses prefer a **subscription-based model** with **predictable monthly costs**.

If your monthly public facing website management budget is $500 or above, [contact us](/en/contact/) if you'd like to schedule a one-hour call to discuss how we can move your web properties to a fully customizable, zero-vendor-lock-in enterprise subscription model.

If you're more of a DIY type, do a web search for migrating from Drupal or Wordpress or Node.js to JAMstack. Before you decide to go the DIY route, though, do yourself a favour and read [Common Small Business Mistake: The Do-It-Yourself Attitude (April 30, 2020) by Ana Fejzagic Livancic, on LinkedIn](https://www.linkedin.com/pulse/common-small-business-mistake-do-it-yourself-attitude-ena/).

Either way, you're on a path to never hear about databases, security updates or end-of-life advisories again. And focus on your business.

<!-- lang: fr -->

Tous les sites web publics fonctionnent de la même façon; les clients demandent une URL et reçoivent en réponse des fichiers standards HTML, CSS, JavaScript et des images.

Si vous construisez le prochain Tinder, Reddit ou Yelp, les choses sont un peu plus complexes. Il vous faut une base de données, des politiques de sécurité, une gestion des utilisateurs, des serveurs PHP ou Node.js, et ainsi de suite. **Si c'est votre cas, cet article n'est pas pour vous!**

Cependant, si tout votre trafic, sauf celui des administrateurs de contenu, est public et anonyme (c'est-à-dire que les utilisateurs ne créent pas de compte), **vous jetez de l'argent par les fenêtres si vous utilisez un CMS comme Drupal ou Wordpress**.

### Wordpress, Drupal, Node.js : la mauvaise solution au mauvais problème

Vous payez le gros prix pour développer, maintenir, mettre à jour, héberger et mettre en cache ces systèmes incroyablement complexes et vulnérables aux attaques (ne calculez pas vos coûts tout de suite, cela vous déprimerait).

La _seule raison pour laquelle vous avez besoin de ces systèmes_ est d'avoir une belle interface d'administration de type CMS, quelque chose comme ceci :

![Une interface d'administration simple avec Wysiwyg](/assets/uploads/netlify-cms-backend.jpg "Une interface d'administration simple avec Wysiwyg")

Pensez-y :

* Vous maintenez une base de données complexe et non versionnée 24 heures sur 24, 7 jours sur 7, 365 jours par année
* Vous devez gérer des sauvegardes
* Comme votre configuration est si inefficace, vous avez besoin d'une mise en cache frontale complexe si vous avez un certain volume de visiteurs
* Vous devez gérer les mises à jour de sécurité de votre CMS

**Tout cela pour pouvoir utiliser un éditeur Wysiwyg une fois par année.**

### À quelle fréquence utilisez-vous votre interface d'administration?

Que vous soyez le seul éditeur de votre site web, à faire des changements une fois par année, ou que vous soyez dix à faire des changements plusieurs fois par jour, **il est tout simplement plus rentable d'utiliser un CMS moderne côté client**.

En termes simples, vous avez deux options :

* Héberger un CMS sur un serveur web disponible en tout temps, 365 jours par année.
* Utiliser les ordinateurs des éditeurs de votre site pour faire fonctionner le CMS **seulement lorsqu'ils en ont besoin**.

Laquelle est la moins chère, à votre avis?

### Oui, mais j'ai trop investi dans Wordpress/Node/Drupal. Je ne peux pas tout changer maintenant

Mauvaise nouvelle, mon ami : Drupal, Wordpress et leurs semblables publient constamment des mises à jour de sécurité; et pire encore, des avis de fin de vie qui vous forcent à faire des changements majeurs, que cela vous plaise ou non.

* [Drupal 7 atteindra sa fin de vie en novembre 2023](https://www.drupal.org/psa-2022-02-23)
* [Fin de vie de Drupal 8 le 2 novembre 2021](https://www.drupal.org/psa-2021-2021-06-29)
* [Wordpress 5.6 PHP end life: How to upgrade to PHP 7](https://strategynewmedia.com/wordpress-php-end-life/)

(Ce n'est pas une coquille, en passant : Drupal 8 atteindra sa fin de vie deux ans avant Drupal 7.)

Maintenant, regardez bien les liens ci-dessus. **Vous dirigez une entreprise, je suis prêt à garantir que vous ne vous souciez pas des avis de fin de vie**.

### Conseil de pro : vos concurrents adoptent une approche beaucoup moins chère et meilleure pour gérer leurs sites web publics

Pendant que vous discutez d'avis de fin de vie, de mises à jour de sécurité et d'options d'hébergement web avec des consultants,

* vous payez le gros prix à des experts du web, **de l'argent que vos concurrents investissent dans leur entreprise**.
* vous consacrez un temps précieux à des sujets qui n'ont aucune incidence sur votre entreprise, **du temps que vos concurrents consacrent à améliorer leurs produits et services**.

### Quelle est donc cette approche?

Pour une entreprise réputée et en croissance, la solution web frontale doit être :

* entièrement à code source ouvert
* entièrement basée sur des standards
* entièrement exempte de dépendance envers un fournisseur
* entièrement personnalisable

Cette approche s'appelle JAMstack, et de grandes marques du monde entier l'utilisent.

### Comment passer à JAMstack?

Vous pouvez embaucher une équipe de développement pour faire passer vos sites à JAMstack, mais chez Dcycle, nous avons constaté que la plupart des entreprises préfèrent un **modèle par abonnement** avec des **coûts mensuels prévisibles**.

Si votre budget mensuel de gestion de sites web publics est de 500 $ ou plus, [contactez-nous](/fr/contact/) si vous voulez planifier un appel d'une heure pour discuter de la façon dont nous pouvons faire passer vos sites web à un modèle d'abonnement d'entreprise entièrement personnalisable, sans aucune dépendance envers un fournisseur.

Si vous êtes plutôt du genre bricoleur, faites une recherche sur la migration de Drupal, Wordpress ou Node.js vers JAMstack. Avant de vous lancer vous-même, toutefois, faites-vous une faveur et lisez [Common Small Business Mistake: The Do-It-Yourself Attitude (30 avril 2020) par Ana Fejzagic Livancic, sur LinkedIn](https://www.linkedin.com/pulse/common-small-business-mistake-do-it-yourself-attitude-ena/).

D'une façon ou d'une autre, vous êtes en voie de ne plus jamais entendre parler de bases de données, de mises à jour de sécurité ou d'avis de fin de vie. Et de vous concentrer sur votre entreprise.
