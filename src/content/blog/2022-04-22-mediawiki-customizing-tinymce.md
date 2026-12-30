---
title:  "Customizing TinyMCE on Mediawiki"
translated_title: "Personnaliser TinyMCE sur Mediawiki"
id: 2022-04-22
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2022-04-22/mediawiki-customizing-tinymce/
redirect_from:
  - /blog/2022-04-22/
  - /node/2022-04-22/
---

<!-- lang: en -->

In this post we will look at how to customize the TinyMCE toolbar for Mediawiki, by making custom toolsets, and we will look at the challenge of figuring out machine names of tools you would like to use.

To follow along, if you have Docker installed, you can use the [Dcycle Mediawiki Starterkit](https://github.com/dcycle/starterkit-mediawiki). You can also fork the project if you want to use it as a basis for your own project.

Download that project and run:

    ./scripts/deploy.sh

That should give you a local URL and username and password to log into an empty wiki.

For now there is no Wysiwyg at all.

Once logged in, go to http://0.0.0.0:8080/index.php/Some_new_page and click "Create this page". Enter "Hello World" and click Save.

Installing the TinyMCE wysiwyg editor
-----

Let's start by installing TinyMCE with its default configuration. This requires a few steps:

* Downloading the TinyMCE code
* Installing TinyMCE in Mediawiki's configuration
* Rebuild and restart the containers

Dcycle Mediawiki Starterkit has commented-out code in [./docker-resources/load-extensions.sh](https://github.com/dcycle/starterkit-mediawiki/blob/master/docker-resources/load-extensions.sh) and [./docker-resources/load-extensions.php](https://github.com/dcycle/starterkit-mediawiki/blob/master/docker-resources/load-extensions.php) to help you. Uncomment that code in your installation, and restart the containers by running, once again:

    ./scripts/deploy.sh

Now you can go back to http://0.0.0.0:8080/index.php/Some_new_page, click "Edit", and you will see a working instance of TinyMCE.

Customizing TinyMCE toolbar
-----

The toolbar can be configured in ./docker-resources/load-extensions.php

Let's start by adding the following code to make a very minimalist version of the Wysiwyg with only "undo", "redo", and, in a separate section (the section change is denoted by the "pipe" character or "\|"), "table":

    $wgTinyMCESettings = [
      "#wpTextbox1" => [
        "toolbar" => implode(' ', [
          'undo',
          'redo',
          '|',
          'table',
        ]),
      ],
    ];

Once again, run:

    ./scripts/deploy.sh

Once again, go back to http://0.0.0.0:8080/index.php/Some_new_page, click "Edit", and you will see your new minimalist toolbar.

Toolbar icon machine names
-----

Now the question is, how do we know that if we want the "Table" icon, its machine name is "table" (as opposed to, say, "wikitable" or something else)?

It turns out that there does not seem to be a centralized list of machine names-to-icons; and finding out the machine name to use for your desired result requires a combination of internet sleuthing and a deep-dive into the source code of [the TinyMCE page](https://www.mediawiki.org/wiki/Extension:TinyMCE).

For example, on the Mediawiki page [Customize toolbar icons, Mediawiki.org, last updated April 21, 2021](https://www.mediawiki.org/wiki/Topic:W76akrulq9pkf5te), we see a list of machine names for icons:

    undo redo | cut copy paste insert selectall | fontselect fontsizeselect bold italic underline strikethrough subscript superscript forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist advlist outdent indent | wikilink wikiunlink table image media | formatselect removeformat| visualchars visualblocks| searchreplace | wikimagic wikisourcecode wikitext wikiupload | wikitoggle nonbreaking singlelinebreak reference comment template

That's all fine and good, but what if the tool you are looking for is not there? For example, on [the TinyMCE page](https://www.mediawiki.org/wiki/Extension:TinyMCE), it says, at the time of this writing, that there is a tool allowing entering a citation or footnote with this icon:

<img src="https://upload.wikimedia.org/wikipedia/commons/d/de/Reference_button_capture_from_TinyMCE_extension.png" alt="icon ab[1] for a footnote" />

> will insert a citation or reference into the content at the cursor position. If anything is selected when the button is pressed it will form the content of the reference.  The reference is initially displayed as [[n]] in the editor.  

**But after a long search I could not find any machine name that works for this**.

I opened a [Stackoverflow question: In Mediawiki's tinymce extension, how to enable/disable buttons?](https://stackoverflow.com/questions/71577367/in-mediawikis-tinymce-extension-how-to-enable-disable-buttons), which touches on this. Unfortunately it did not go viral...

I have had to do quite a bit of forensic searching [in the source code](https://github.com/wikimedia/mediawiki-extensions-TinyMCE) to obtain a lot of leads that did not work, like [footnote](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=footnote), [reference](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=editor.ui.registry.addMenuItem&type=code), [mw_wikireference](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=mw_wikireference&type=code).

So what is the machine name for the citation/reference tool? This is one of those cases where I came up empty-handed. If you know what it is, please provide the answer in the comments or on the Stackoverflow question mentioned above.

<!-- lang: fr -->

Dans cet article, nous verrons comment personnaliser la barre d'outils TinyMCE pour Mediawiki, en créant des ensembles d'outils sur mesure, et nous verrons à quel point il est difficile de trouver les noms machine des outils que vous voulez utiliser.

Pour suivre, si Docker est installé, vous pouvez utiliser le [Dcycle Mediawiki Starterkit](https://github.com/dcycle/starterkit-mediawiki). Vous pouvez aussi faire un fork du projet si vous voulez l'utiliser comme base pour votre propre projet.

Téléchargez ce projet et exécutez :

    ./scripts/deploy.sh

Cela devrait vous donner une URL locale, ainsi qu'un nom d'utilisateur et un mot de passe pour vous connecter à un wiki vide.

Pour l'instant, il n'y a aucun éditeur Wysiwyg.

Une fois connecté, allez à http://0.0.0.0:8080/index.php/Some_new_page et cliquez sur « Create this page ». Écrivez « Hello World » et cliquez sur Save.

Installer l'éditeur wysiwyg TinyMCE
-----

Commençons par installer TinyMCE avec sa configuration par défaut. Cela nécessite quelques étapes :

* Télécharger le code de TinyMCE
* Installer TinyMCE dans la configuration de Mediawiki
* Reconstruire et redémarrer les conteneurs

Pour vous aider, le Dcycle Mediawiki Starterkit contient du code en commentaire dans [./docker-resources/load-extensions.sh](https://github.com/dcycle/starterkit-mediawiki/blob/master/docker-resources/load-extensions.sh) et [./docker-resources/load-extensions.php](https://github.com/dcycle/starterkit-mediawiki/blob/master/docker-resources/load-extensions.php). Décommentez ce code dans votre installation, et redémarrez les conteneurs en exécutant de nouveau :

    ./scripts/deploy.sh

Vous pouvez maintenant retourner à http://0.0.0.0:8080/index.php/Some_new_page, cliquer sur « Edit », et vous verrez une instance fonctionnelle de TinyMCE.

Personnaliser la barre d'outils TinyMCE
-----

La barre d'outils peut être configurée dans ./docker-resources/load-extensions.php

Commençons par ajouter le code suivant pour obtenir une version très minimaliste du Wysiwyg avec seulement « undo », « redo » et, dans une section séparée (le changement de section est indiqué par le caractère « pipe » ou « \| »), « table » :

    $wgTinyMCESettings = [
      "#wpTextbox1" => [
        "toolbar" => implode(' ', [
          'undo',
          'redo',
          '|',
          'table',
        ]),
      ],
    ];

Encore une fois, exécutez :

    ./scripts/deploy.sh

Encore une fois, retournez à http://0.0.0.0:8080/index.php/Some_new_page, cliquez sur « Edit », et vous verrez votre nouvelle barre d'outils minimaliste.

Noms machine des icônes de la barre d'outils
-----

La question est maintenant : comment savoir que, si nous voulons l'icône « Table », son nom machine est « table » (et non, disons, « wikitable » ou autre chose)?

Il s'avère qu'il ne semble pas y avoir de liste centralisée associant noms machine et icônes; trouver le nom machine à utiliser pour obtenir le résultat voulu demande un mélange de travail de détective sur internet et de plongée dans le code source de [la page TinyMCE](https://www.mediawiki.org/wiki/Extension:TinyMCE).

Par exemple, sur la page Mediawiki [Customize toolbar icons, Mediawiki.org, dernière mise à jour le 21 avril 2021](https://www.mediawiki.org/wiki/Topic:W76akrulq9pkf5te), nous voyons une liste de noms machine pour les icônes :

    undo redo | cut copy paste insert selectall | fontselect fontsizeselect bold italic underline strikethrough subscript superscript forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist advlist outdent indent | wikilink wikiunlink table image media | formatselect removeformat| visualchars visualblocks| searchreplace | wikimagic wikisourcecode wikitext wikiupload | wikitoggle nonbreaking singlelinebreak reference comment template

C'est bien beau, mais que faire si l'outil que vous cherchez n'y est pas? Par exemple, sur [la page TinyMCE](https://www.mediawiki.org/wiki/Extension:TinyMCE), il est indiqué, au moment d'écrire ces lignes, qu'il existe un outil permettant de saisir une citation ou une note de bas de page avec cette icône :

<img src="https://upload.wikimedia.org/wikipedia/commons/d/de/Reference_button_capture_from_TinyMCE_extension.png" alt="icône ab[1] pour une note de bas de page" />

> will insert a citation or reference into the content at the cursor position. If anything is selected when the button is pressed it will form the content of the reference.  The reference is initially displayed as [[n]] in the editor.  

**Mais après une longue recherche, je n'ai trouvé aucun nom machine qui fonctionne pour cela**.

J'ai posé une [question sur Stackoverflow : In Mediawiki's tinymce extension, how to enable/disable buttons?](https://stackoverflow.com/questions/71577367/in-mediawikis-tinymce-extension-how-to-enable-disable-buttons), qui aborde ce sujet. Malheureusement, elle n'est pas devenue virale...

J'ai dû faire pas mal de recherches approfondies [dans le code source](https://github.com/wikimedia/mediawiki-extensions-TinyMCE) pour obtenir beaucoup de pistes qui n'ont pas fonctionné, comme [footnote](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=footnote), [reference](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=editor.ui.registry.addMenuItem&type=code), [mw_wikireference](https://github.com/wikimedia/mediawiki-extensions-TinyMCE/search?q=mw_wikireference&type=code).

Quel est donc le nom machine de l'outil de citation ou de référence? C'est un de ces cas où je suis revenu bredouille. Si vous le connaissez, veuillez donner la réponse dans les commentaires ou à la question Stackoverflow mentionnée plus haut.
