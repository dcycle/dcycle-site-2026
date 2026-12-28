---
title:  "Translating a Drupal user interface (PHP and Javascript): a workflow"
translated_title: "Traduire une interface utilisateur Drupal (PHP et Javascript) : un flux de travail"
author: admin
id: 2022-02-27
tags:
  - blog
  - planet
permalink: /blog/2022-02-27/drupal-translation-workflow/
redirect_from:
  - /blog/2022-02-27/
  - /node/2022-02-27/
---

<!-- lang: en -->

So you find yourself, as one does, building a complete user interface with PHP and Javascript for Drupal 9; and you'd like to delegate the translation of the front-end to a non-developer. (You want the client to be empowered to change the UI strings in English or any other language; you _don't_ want to be a bottleneck for string translations).

### Three types of translations

Translations can be done in PHP, like this:

    use Drupal\Core\StringTranslation\StringTranslationTrait;

    class MyClass {

      use StringTranslationTrait;

      function foo() {
        return $this->t('Hello, @n', [
          '@n' => 'world',
        ]);
      }
    }

They can also be done in JavaScript, like this:

    ...
    function foo() {
      return Drupal.t('Hello @n', {
        '@n': 'world',
      });
    }
    ...

Finally you can translate strings directly in twig template files, like this:

    ...
    <div>{{ "Hello World" | trans }}</div>
    ...

### Starting from the beginning

Let's take a concrete example: we will provide code for a very simple application which shows a pseudo-dashboard.

If you start with a standard Drupal installation, and an empty module named `my_custom_module`, here is some convoluted code which uses the three types of translations above to achieve a dashboard which does nothing useful:

./my_custom_module.routing.yml:

    my_custom_module.dashboard:
      path: '/my-dashboard'
      defaults:
        _controller: '\Drupal\my_custom_module\Controller\MyDashboard::content'
      requirements:
        _permission: 'administer site configuration'

./my_custom_module.libraries.yml

    current_time:
      js:
        current_time.js: {}
      dependencies:
        - core/jquery

./my_custom_module.module

    <?php
    function my_custom_module_theme() {
      return [
        'my_custom_module_dashboard' => [
          'template' => 'dashboard',
          'variables' => [
            'admin_page_link' => '',
          ],
        ],
      ];
    }

./templates/dashboard.html.twig

    {{ attach_library('my_custom_module/current_time') }}
    <h3>{{ "Welcome to your Dashboard" | trans }}<h3>
    <div>
      <div>{{ admin_page_link }}</div>
      <div class="current-time"></div>
    </div>

./current_time.js:

    (function ($, Drupal, drupalSettings) {
      Drupal.behaviors.MyCustomModuleCurrentTime = {
        attach: function (context, settings) {
          $('.current-time').html(Drupal.t('This page was generated on @t', {
            '@t': Date(),
          }));
        }
      };
    })(jQuery, Drupal, drupalSettings);

./src/Controller/MyDashboard.php

    <?php

    namespace Drupal\my_custom_module\Controller;

    use Drupal\Core\Controller\ControllerBase;
    use Drupal\Core\StringTranslation\StringTranslationTrait;
    use Drupal\Core\Url;
    use Drupal\Core\Link;

    class MyDashboard extends ControllerBase {

      use StringTranslationTrait;

      public function content() {
        $return = [
          '#theme' => 'my_custom_module_dashboard',
          // Don't ask me why making links is so complicated in Drupal.
          '#admin_page_link' => Link::fromTextAndUrl($this->t('Go to admin'), Url::fromRoute('system.admin'))->toString(),
        ];

        return $return;
      }

    }

### Enabling your custom module and some translation-specific modules:

Once your module has an info file (read up on how to build a custom module if you're not sure how), you can enable your custom module and the config_translation module:

    drush en -y config_translation my_custom_module
    chown www-data:www-data sites/default/files/translations

### Adding a language

For this demo we'll add French. To do that,

* Go to /admin/config/regional/language
* Select Add Language, then French. This should update Drupal for French.

### Making English strings overridable

Base English strings are hard-coded, but administrators can override them. This will free your time for development. To enable admins to override strings:

* Go to /admin/config/regional/language/edit/en
* Check "Enable interface translation to English", then save.

Let's visit our dashboard
-----

If you have correctly created your my_custom_module, above, you will be able to log in as user, visit /my-dashboard, and see the following:

> Welcome to your Dashboard<br/>
> Go to admin<br/>
> This page was generated on Sun Feb 27 2022 23:11:08 GMT-0500 (EST)

This dashboard is useless, except in that it demonstrates how to provide translatable strings in PHP, Javascript, and Twig. The point is to show that regardless how you code your translatable strings (PHP, Javascript, or Twig), your string can be translated and overridden in the administrative Drupal interface.

Translating our strings to French
-----

So let's see if we can use a nice admin interface to translate our strings to French. Go to /admin/config/regional/translate?langcode=fr, and in the search box, enter:

* Welcome to your Dashboard
* Go to admin
* This page was generated

Translate each of those to French:

* Bienvenue à votre tableau de bord
* Allez à la page admin
* Cette page a été générée le @t

The idea is that this is something non-developers can do with a bit of training (especially for string parameters such as '@t').

Testing the French version
-----

Visit:

* /fr/my-dashboard
* /my-dashboard

You will now see the dashboard in both French and English.

Overriding English strings
-----

It can be inefficient to modify the underlying English strings in code every time an English string is modified. So we can also "translate" English strings to English. Let's say you don't like the base strings, you can translate them, in English, to:

* Welcome to your great Dashboard
* Go to the admin page
* This page was viewed on @t

The good news is that this can be done exactly the same way for English as for non-English languages:

* go to /admin/config/regional/translate?langcode=en
* search for the base strings
* override them

Empowering non-developers to translate strings: a time-saver
-----

I have found that most clients will send unversioned Excel files or (ugh!) Word documents with string modification or translation requests. Dealing with these is time-consuming for developers, and expensive for clients.

After a 30-minute traning on how to translate strings, with hyperlinks to the string-translation pages on a wiki perhaps, clients are empowered to do their own translation, and developers are not distracted.

An added bonus of string overrides is that you can write your end-to-end tests based on unchanging strings, [for example here we are asserting that the string "Log In" is on the /user page](https://github.com/dcycle/starterkit-drupal8site/blob/9/tests/browser-tests/testLogInAndEdit.js), regardless of whether your site-editors decide to change, say, "Log In" to "Log in" (with a lower-case i) or whatever else.

Happy coding!

<!-- lang: fr -->

Vous voilà donc, comme cela arrive, en train de construire une interface utilisateur complète en PHP et Javascript pour Drupal 9, et vous aimeriez déléguer la traduction de l'interface à quelqu'un qui n'est pas développeur. (Vous voulez que le client puisse changer les chaînes de l'interface en anglais ou dans toute autre langue; vous _ne voulez pas_ être un goulot d'étranglement pour la traduction des chaînes).

### Trois types de traductions

Les traductions peuvent se faire en PHP, comme ceci :

    use Drupal\Core\StringTranslation\StringTranslationTrait;

    class MyClass {

      use StringTranslationTrait;

      function foo() {
        return $this->t('Hello, @n', [
          '@n' => 'world',
        ]);
      }
    }

Elles peuvent aussi se faire en JavaScript, comme ceci :

    ...
    function foo() {
      return Drupal.t('Hello @n', {
        '@n': 'world',
      });
    }
    ...

Enfin, vous pouvez traduire des chaînes directement dans des fichiers de gabarit twig, comme ceci :

    ...
    <div>{{ "Hello World" | trans }}</div>
    ...

### Partir du début

Prenons un exemple concret : nous fournirons le code d'une application très simple qui affiche un pseudo-tableau de bord.

Si vous partez d'une installation Drupal standard et d'un module vide nommé `my_custom_module`, voici du code alambiqué qui utilise les trois types de traductions ci-dessus pour obtenir un tableau de bord qui ne fait rien d'utile :

./my_custom_module.routing.yml :

    my_custom_module.dashboard:
      path: '/my-dashboard'
      defaults:
        _controller: '\Drupal\my_custom_module\Controller\MyDashboard::content'
      requirements:
        _permission: 'administer site configuration'

./my_custom_module.libraries.yml

    current_time:
      js:
        current_time.js: {}
      dependencies:
        - core/jquery

./my_custom_module.module

    <?php
    function my_custom_module_theme() {
      return [
        'my_custom_module_dashboard' => [
          'template' => 'dashboard',
          'variables' => [
            'admin_page_link' => '',
          ],
        ],
      ];
    }

./templates/dashboard.html.twig

    {{ attach_library('my_custom_module/current_time') }}
    <h3>{{ "Welcome to your Dashboard" | trans }}<h3>
    <div>
      <div>{{ admin_page_link }}</div>
      <div class="current-time"></div>
    </div>

./current_time.js :

    (function ($, Drupal, drupalSettings) {
      Drupal.behaviors.MyCustomModuleCurrentTime = {
        attach: function (context, settings) {
          $('.current-time').html(Drupal.t('This page was generated on @t', {
            '@t': Date(),
          }));
        }
      };
    })(jQuery, Drupal, drupalSettings);

./src/Controller/MyDashboard.php

    <?php

    namespace Drupal\my_custom_module\Controller;

    use Drupal\Core\Controller\ControllerBase;
    use Drupal\Core\StringTranslation\StringTranslationTrait;
    use Drupal\Core\Url;
    use Drupal\Core\Link;

    class MyDashboard extends ControllerBase {

      use StringTranslationTrait;

      public function content() {
        $return = [
          '#theme' => 'my_custom_module_dashboard',
          // Don't ask me why making links is so complicated in Drupal.
          '#admin_page_link' => Link::fromTextAndUrl($this->t('Go to admin'), Url::fromRoute('system.admin'))->toString(),
        ];

        return $return;
      }

    }

### Activer votre module sur mesure et des modules propres à la traduction :

Une fois que votre module a un fichier info (renseignez-vous sur la création d'un module sur mesure si vous ne savez pas comment faire), vous pouvez activer votre module et le module config_translation :

    drush en -y config_translation my_custom_module
    chown www-data:www-data sites/default/files/translations

### Ajouter une langue

Pour cette démonstration, nous ajouterons le français. Pour ce faire,

* Allez à /admin/config/regional/language
* Sélectionnez Add Language, puis French. Cela devrait mettre Drupal à jour pour le français.

### Permettre de redéfinir les chaînes anglaises

Les chaînes anglaises de base sont codées en dur, mais les administrateurs peuvent les redéfinir. Cela libérera votre temps pour le développement. Pour permettre aux administrateurs de redéfinir les chaînes :

* Allez à /admin/config/regional/language/edit/en
* Cochez « Enable interface translation to English », puis enregistrez.

Visitons notre tableau de bord
-----

Si vous avez correctement créé my_custom_module, plus haut, vous pourrez vous connecter, visiter /my-dashboard, et voir ceci :

> Welcome to your Dashboard<br/>
> Go to admin<br/>
> This page was generated on Sun Feb 27 2022 23:11:08 GMT-0500 (EST)

Ce tableau de bord est inutile, sauf qu'il montre comment fournir des chaînes traduisibles en PHP, en Javascript et en Twig. Le but est de montrer que, quelle que soit la façon dont vous codez vos chaînes traduisibles (PHP, Javascript ou Twig), elles peuvent être traduites et redéfinies dans l'interface administrative de Drupal.

Traduire nos chaînes en français
-----

Voyons donc si nous pouvons utiliser une belle interface d'administration pour traduire nos chaînes en français. Allez à /admin/config/regional/translate?langcode=fr et, dans la boîte de recherche, saisissez :

* Welcome to your Dashboard
* Go to admin
* This page was generated

Traduisez chacune en français :

* Bienvenue à votre tableau de bord
* Allez à la page admin
* Cette page a été générée le @t

L'idée est que c'est quelque chose que des non-développeurs peuvent faire avec un peu de formation (surtout pour les paramètres de chaîne comme '@t').

Tester la version française
-----

Visitez :

* /fr/my-dashboard
* /my-dashboard

Vous verrez maintenant le tableau de bord en français et en anglais.

Redéfinir les chaînes anglaises
-----

Il peut être inefficace de modifier les chaînes anglaises sous-jacentes dans le code chaque fois qu'une chaîne anglaise change. Nous pouvons donc aussi « traduire » les chaînes anglaises en anglais. Disons que vous n'aimez pas les chaînes de base; vous pouvez les traduire, en anglais, par :

* Welcome to your great Dashboard
* Go to the admin page
* This page was viewed on @t

La bonne nouvelle est que cela se fait exactement de la même façon pour l'anglais que pour les autres langues :

* allez à /admin/config/regional/translate?langcode=en
* cherchez les chaînes de base
* redéfinissez-les

Permettre aux non-développeurs de traduire des chaînes : un gain de temps
-----

J'ai constaté que la plupart des clients envoient des fichiers Excel non versionnés ou (beurk!) des documents Word avec des demandes de modification ou de traduction de chaînes. Les traiter prend beaucoup de temps aux développeurs, et coûte cher aux clients.

Après une formation de 30 minutes sur la traduction de chaînes, avec peut-être des hyperliens vers les pages de traduction sur un wiki, les clients peuvent faire leurs propres traductions, et les développeurs ne sont pas distraits.

Un autre avantage de la redéfinition de chaînes est que vous pouvez écrire vos tests de bout en bout en fonction de chaînes qui ne changent pas, [par exemple, ici nous vérifions que la chaîne « Log In » est sur la page /user](https://github.com/dcycle/starterkit-drupal8site/blob/9/tests/browser-tests/testLogInAndEdit.js), que les éditeurs de votre site décident ou non de changer, disons, « Log In » pour « Log in » (avec un i minuscule) ou quoi que ce soit d'autre.

Bonne programmation!
