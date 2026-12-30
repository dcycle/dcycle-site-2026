---
title: "What is Language Fallback on Drupal?"
translated_title: "Qu'est-ce que la langue de repli (language fallback) dans Drupal?"
date: 2025-08-25T14:43:30.853Z
id: 2025-08-25
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
  - planet
permalink: /blog/2025-08-25/drupal-language-fallback/
redirect_from:
  - /blog/2025-08-25/
  - /node/2025-08-25/
---

<!-- lang: en -->

In this post I will touch on

* what language fallback is in Drupal
* how it affects path aliases
* how and why modules can apply hook_language_fallback_candidates_alter()
* what problem the Drupal issue [#3091336 Allow altering of the language fallback for path aliases] is meant to solve

To get the most of this article, it is best to have your own new, temporary installation of Drupal (I have used 11.2.2) such as [starterkit-drupalsite](https://github.com/dcycle/starterkit-drupalsite).

Initial setup
-----

Let's start by getting a working installation of Drupal for our needs:

* drush en -y content_translation
* /admin/config/regional/language/add
* Add the language "French"
* /admin/config/regional/language/add
* Add the language "Spanish"
* /admin/config/regional/language
* Confirm that the languages are ordered Englsh - French - Spanish
* /admin/structure/types/manage/page
* Language settings: Enable translation: Save
* /node/add/page
* Title: "This is the page in English"
* Save
* Confirm that /es/node/1, /fr/node/1, and /node/1 all show the title "This is the page in English"

What is language fallback?
-----

To understand language fallback, let's add a translation for /node/1:

* /fr/node/1/translations/add/en/fr
* Title: "This is the page in French"
* Save (this translation)
* Now, /fr/node/1 shows "This is the page in French" and /node/1 shows "This is the page in English" as expected.

When you visit "/es/node/1" you will see "This is the page in English", why?

Recall that at /admin/config/regional/language our languages are ordered Englsh - French - Spanish, so in this case when the system gets a request for Spanish, which does not exist, it will go in order, and show the first instance that does exist, in this case English.

In /admin/config/regional/language, change the order to see what happens to a request for Spanish:

*Because of issue [#3543132](https://www.drupal.org/project/drupal/issues/3543132), you will need to clear cache (drush cr) after changing the order of languages to see an effect.

| /admin/config/regional/language order | /es/node/1 shows, after cache clear |
|---------------------------------------|-------------------------------------|
| English - French - Spanish            | This is the page in English         |
| English - Spanish - French            | This is the page in English         |
| French - Spanish - English            | This is the page in French          |
| French - English - Spanish            | This is the page in French          |
| Spanish - French - English            | This is the page in French          |
| Spanish - English - French            | This is the page in English         |

When you're don, reset the order to English - French - Spanish and clear the cache.

Path aliases and language fallback
-----

To better understand how path aliases work with language fallback, let's add a language switcher to our pages:

* /admin/structure/block
* Next to "Header", click "Place block"
* Place the language switcher block

You can test this by going to /node/1 and you'll be able to switch between languages.

Let's create a new page which we will call "About us", with a path alias:

* /node/add/page
* Title: "About Us"
* URL alias: "/about-us"
* Save

Now, when you're on the /about-us page, you will see the language switcher, and if you hover over languages, you will notice that:

* English: /about-us
* French: /fr/node/2
* Spanish: /es/node/2

<!-- lang: fr -->

Dans cet article, j'aborderai

* ce qu'est la langue de repli dans Drupal
* comment elle influe sur les alias de chemin
* comment et pourquoi les modules peuvent appliquer hook_language_fallback_candidates_alter()
* quel problème le billet Drupal [#3091336 Allow altering of the language fallback for path aliases] vise à résoudre

Pour profiter au maximum de cet article, il est préférable d'avoir votre propre installation temporaire et neuve de Drupal (j'ai utilisé 11.2.2), comme [starterkit-drupalsite](https://github.com/dcycle/starterkit-drupalsite).

Configuration initiale
-----

Commençons par obtenir une installation de Drupal qui répond à nos besoins :

* drush en -y content_translation
* /admin/config/regional/language/add
* Ajoutez la langue « French »
* /admin/config/regional/language/add
* Ajoutez la langue « Spanish »
* /admin/config/regional/language
* Confirmez que les langues sont dans l'ordre anglais - français - espagnol
* /admin/structure/types/manage/page
* Language settings : Enable translation : Save
* /node/add/page
* Titre : « This is the page in English »
* Enregistrez
* Confirmez que /es/node/1, /fr/node/1 et /node/1 affichent tous le titre « This is the page in English »

Qu'est-ce que la langue de repli?
-----

Pour comprendre la langue de repli, ajoutons une traduction pour /node/1 :

* /fr/node/1/translations/add/en/fr
* Titre : « This is the page in French »
* Enregistrez (cette traduction)
* Maintenant, /fr/node/1 affiche « This is the page in French » et /node/1 affiche « This is the page in English », comme prévu.

Lorsque vous visitez « /es/node/1 », vous verrez « This is the page in English ». Pourquoi?

Rappelez-vous qu'à /admin/config/regional/language, nos langues sont dans l'ordre anglais - français - espagnol; dans ce cas, lorsque le système reçoit une requête pour l'espagnol, qui n'existe pas, il suit cet ordre et affiche la première version qui existe, ici l'anglais.

Dans /admin/config/regional/language, changez l'ordre pour voir ce qui arrive à une requête pour l'espagnol :

*En raison du billet [#3543132](https://www.drupal.org/project/drupal/issues/3543132), vous devrez vider la cache (drush cr) après avoir changé l'ordre des langues pour voir un effet.

| Ordre dans /admin/config/regional/language | /es/node/1 affiche, une fois la cache vidée |
|---------------------------------------|-------------------------------------|
| Anglais - français - espagnol         | This is the page in English         |
| Anglais - espagnol - français         | This is the page in English         |
| Français - espagnol - anglais         | This is the page in French          |
| Français - anglais - espagnol         | This is the page in French          |
| Espagnol - français - anglais         | This is the page in French          |
| Espagnol - anglais - français         | This is the page in English         |

Lorsque vous avez terminé, remettez l'ordre à anglais - français - espagnol et videz la cache.

Alias de chemin et langue de repli
-----

Pour mieux comprendre comment les alias de chemin fonctionnent avec la langue de repli, ajoutons un sélecteur de langue à nos pages :

* /admin/structure/block
* À côté de « Header », cliquez sur « Place block »
* Placez le bloc du sélecteur de langue

Vous pouvez tester ceci en allant à /node/1, où vous pourrez passer d'une langue à l'autre.

Créons une nouvelle page que nous appellerons « About us », avec un alias de chemin :

* /node/add/page
* Titre : « About Us »
* Alias d'URL : « /about-us »
* Enregistrez

Maintenant, lorsque vous êtes sur la page /about-us, vous verrez le sélecteur de langue, et si vous survolez les langues, vous remarquerez que :

* Anglais : /about-us
* Français : /fr/node/2
* Espagnol : /es/node/2
