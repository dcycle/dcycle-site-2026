---
lang: fr
title: "Langues et dialectes dans Drupal"
translated_title: "Languages and dialects in Drupal"
date: 2025-01-19T14:43:30.853Z
id: 2025-01-19
image: patent-us37165
author: albert
ai:
  en: "AI translation of a non-AI text"
  fr: 0
tags:
  - blog
permalink: /blog/2025-01-19/drupal-langues-dialectes/
redirect_from:
  - /blog/2025-01-19/
  - /node/2025-01-19/
---

<!-- lang: fr -->

Dans le contexte de ce billet de blogue, on entend par dialecte une variation d'une langue. Par exemple, le français québécois est différent, dans certains cas, du français de france.

Commençons par le cas de base: un site qui a les langues "anglais" et "français".

Vous pourriez par exemple avec un site avec deux langues, l'anglais (en) et le français (fr), avec une page "About us" et sa traduction "À propos de nous".

Pour suivre avec nous:

## Créez un nouveau site Drupal; installer et configurer certains modules

Une fois que vous avez la dernière version de Drupal 11 (11.1.0 au moment d'écrire ces lignes), vous pouvez faire:

    drush si -y
    drush en -y \
      language \
      config_translation \
      content_translation

Le répertoire public://translations doit exister, sinon vous aurez peut-être une erreur au moment d'ajouter la langue française.

    mkdir -p sites/default/files/translations
    chown -R www-data:www-data sites/default/files/translations

Ensuite:

* Connectez-vous comme utilisateur 1
* allez à /admin/config/regional/language/add
* Ajoutez "French"
* En principe cela devrai importer toutes les traductions françaises pour l'interface. Sinon, déboguez!
* Mettez "French" comme langue par défaut
* Enregistrez

Maintenant, tous les chemins sur votre site débuteront par /fr par défaut.

Par exemple, votre page d'accueil sera /fr et le contenu s'affichera en français, pas en anglais.

Maintenant rendez votre type de contenu "page" traduisible:

* allez à /fr/admin/structure/types/manage/page
* choisissez l'onglet "Paramètres de langue"
* cochez "Afficher le sélecteur de langue sur les pages de création et de modification."
* cochez "Activer la traduction".
* enregistrez

Activez le sélecteur de langue:

* allez à /fr/admin/structure/block
* dans Menu principal, cliquez "Placer le bloc"
* positionnez le bloc "Sélecteur de langue"
* Enregistrer le bloc
* Sur la page de mise en page des blocs, cliquez "Enregistrez les blocs"

## Créez votre premier contenu

Maintenant créez votre page "À propos de nous":

* /fr/node/add/page
* Titre: À propos de nous
* Enregistrer
* /fr/node/1/translations
* Vis-à-vis Anglais, cliquez ajouter
* Titre: About us

## Ajoutons un dialecte au français

Imaginons maintenant qu'on veuille faire une nouvelle page:

* En français, "Une balado pour votre fin de semaine de magasinage"
* En anglais, "A podcast for your shopping week-end"

Imaginons qu'on se trouve au Québec, ou cette terminologie est standard. Mais là on aimerait que notre site soit aussi visité en france, par exemple. En France, on utilisera plutôt "Un podcast pour votre week-end de shopping".

C'est là qu'on ajoutera un dialecte: en plus de "en" (anglais) et "fr" (français), on ajoutera le dialecte "de France", qu'on appellera "fr-fr":

* allez à /fr/admin/config/regional/language/add
* dans Nom de la langue, choisissez "Langue personnalisée..."
* Code de la langue: "fr-fr"
* Nom de la langue: "Français de France"

## Ajoutons une version en français de France de notre page sur le balado

* allez à votre page "Une balado pour votre fin de semaine de magasinage"
* cliquez sur Traduire
* vis-à-vis français de France, ajouter
* mettez comme titre: "Un podcast pour votre week-end de shopping"

## Problème: notre page en français de France a une interface anglaise

Drupal ne sait pas que notre langue personnalisée "fr-fr" est un dialecte du français, ce qui fait qu'en visitant "Un podcast pour votre week-end de shopping", Drupal ne trouve pas de traduction en fr-fr pour l'interface, et affiche donc l'interface en anglais.











Dans cet exemple, nous définirons deux langues sur notre site Drupal:

* fr (le français)

<!-- lang: en -->

In the context of this blog post, a dialect means a variation of a language. For example, Quebec French is different, in some cases, from the French of France.

Let's start with the basic case: a site which has the languages "English" and "French".

You might, for example, have a site with two languages, English (en) and French (fr), with a page "About us" and its translation "À propos de nous".

To follow along:

## Create a new Drupal site; install and configure certain modules

Once you have the latest version of Drupal 11 (11.1.0 at the time of this writing), you can run:

    drush si -y
    drush en -y \
      language \
      config_translation \
      content_translation

The directory public://translations must exist, otherwise you might get an error when adding the French language.

    mkdir -p sites/default/files/translations
    chown -R www-data:www-data sites/default/files/translations

Next:

* Log in as user 1
* go to /admin/config/regional/language/add
* Add "French"
* In principle, this should import all the French translations for the interface. If not, debug!
* Set "French" as the default language
* Save

Now, all paths on your site will start with /fr by default.

For example, your home page will be /fr and the content will be displayed in French, not in English.

Now make your "page" content type translatable:

* go to /fr/admin/structure/types/manage/page
* choose the "Paramètres de langue" (Language settings) tab
* check "Afficher le sélecteur de langue sur les pages de création et de modification." (Show language selector on create and edit pages)
* check "Activer la traduction" (Enable translation).
* save

Enable the language switcher:

* go to /fr/admin/structure/block
* in Main menu, click "Placer le bloc" (Place block)
* position the "Sélecteur de langue" (Language switcher) block
* Save the block
* On the block layout page, click "Enregistrez les blocs" (Save blocks)

## Create your first content

Now create your "À propos de nous" page:

* /fr/node/add/page
* Title: À propos de nous
* Save
* /fr/node/1/translations
* Next to English, click add
* Title: About us

## Let's add a dialect to French

Now imagine we want to create a new page:

* In French, "Une balado pour votre fin de semaine de magasinage"
* In English, "A podcast for your shopping week-end"

Let's imagine we are in Quebec, where this terminology is standard. But we would also like our site to be visited in France, for example. In France, one would instead say "Un podcast pour votre week-end de shopping".

This is where we will add a dialect: in addition to "en" (English) and "fr" (French), we will add the "France" dialect, which we will call "fr-fr":

* go to /fr/admin/config/regional/language/add
* in the language name, choose "Langue personnalisée..." (Custom language)
* Language code: "fr-fr"
* Language name: "Français de France"

## Let's add a version of our podcast page in the French of France

* go to your page "Une balado pour votre fin de semaine de magasinage"
* click Translate
* next to Français de France, add
* set the title to: "Un podcast pour votre week-end de shopping"

## Problem: our page in the French of France has an English interface

Drupal does not know that our custom language "fr-fr" is a dialect of French, so when you visit "Un podcast pour votre week-end de shopping", Drupal does not find an fr-fr translation for the interface, and therefore displays the interface in English.











In this example, we will define two languages on our Drupal site:

* fr (French)
