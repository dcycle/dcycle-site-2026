---
lang: fr
title: "C'est quoi once() et context dans le Javascript Drupal"
translated_title: "What are once() and context in Drupal JavaScript?"
date: 2024-09-08T14:43:30.853Z
id: 2024-09-08
image: patent-us1700840a
author: albert
ai:
  en: "AI translation of a non-AI text"
  fr: 0
tags:
  - blog
permalink: /blog/2024-09-08/once-context-javascript-drupal/
redirect_from:
  - /blog/2024-09-08/
  - /node/2024-09-08/
---

<!-- lang: fr -->

Si nous voulons ajouter un comportement à un élément du DOM dans Drupal, il peut être utile de comprendre comment `once()` et `context` fonctionnent.

Prenons un exemple où un bloc affiche un bouton et que du Javascript ajoute un comportement (event handler) lorsque le bouton est cliqué affichant un message dans la console.

Pour commencer, sur une installation Drupal toute neuve, créons un module minimal `exemple_context` qui fait ce qu'on veut.

### `exemple_context.info.yml`

    name: Exemple de contexte
    type: module
    core_version_requirement: ^10 || ^11

### `exemple_context.libraries.yml`

    mon-js:
      js:
        js/mon-js.js: {}
      dependencies:
      - core/jquery

### `js/mon-js.js`

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $('button.exemple-context').click(function () {
            console.log("Ceci est déclanché lorsqu'on clique le bouton");
          });
        }
      };
    })(jQuery);

### `exemple_context.module`

    <?php

    function exemple_context_theme() {
      return [
        'exemplecontext' => [
          'variables' => [],
        ],
      ];
    }

### `templates/exemplecontext.html.twig`

    <button type="button" class="exemple-context">Cliquez-moi</button>

### `src/Plugin/Block/ExempleContext.php`

    <?php

    namespace Drupal\exemple_context\Plugin\Block;

    use Drupal\Core\Block\Attribute\Block;
    use Drupal\Core\Block\BlockBase;
    use Drupal\Core\StringTranslation\TranslatableMarkup;

    #[Block(
      id: "exemplecontext",
      admin_label: new TranslatableMarkup("Un exemple de context"),
    )]

    class ExempleContext extends BlockBase {
      public function build() {
        return [
          '#attached' => [
            'library' => ['exemple_context/mon-js'],
          ],
          '#theme' => 'exemplecontext',
        ];
      }
    }

## Installez votre bloc

Commencez par installer votre module:

    drush en -y exemple_context

Ensuite voyons notre bloc:

* Aller au /admin/structure/block
* Dans Content, cliquer sur "Place block"
* Placer "Un exemple de context"
* Visitez la page d'accueil

## Testez votre bouton

Sur Safari sur Mac, en cliquant sur "Cliquez-moi", vous verrez que l'alerte "Ceci est déclanché lorsqu'on clique le bouton" apparaît plus d'une fois, ce qui n'est pas le comportement désiré! (Sur Chrome sur Mac, du moins pour moi, le message "Ceci est déclanché lorsqu'on clique le bouton" n'apparaît qu'une seule fois, donc faisons nos tests sur Safari. Je présume que Chrome évite d'insaller le même click handler plus d'une fois.)

## Une correction possible (à ne pas faire!): off()

Un petit hack au `js/mon-js.js` semble régler le problème:

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $('button.exemple-context')
            // off() enlève tous les événements click, pas juste le nôtre!
            .off()
            .click(function () {
              alert('Ceci est déclanché lorsqu'on clique le bouton');
            });
        }
      };
    })(jQuery);

Maintenant, si vous faites un refresh en dur (commande-option-R sur Safari sur Mac, commande-shift-R sur Chrome sur Mac...), votre fureteur chargera cette dernière version du JavaScript, et votre problème _semblera_ réglé: l'alerge n'apparaîtra qu'une seule fois sur Safari.

Pour comprendre pourquoi ceci est une mauvaise idée, imaginez que d'autres librairies veulent aussi ajouter des événements sur clic pour votre bouton:

* Ajoutez un nouveau document `js/mon-js2.js`, identique à `mon-js.js` mais en remplaçant 'Drupal.behaviors.ExempleContext' par 'Drupal.behaviors.ExempleContext2'; et en remplaçant "Ceci est déclanché lorsqu'on clique le bouton" par "Ceci est aussi déclanché lorsqu'on clique le bouton".
* Dans `exemple_context.libraries.yml`, clônez mon-js et déclarez une librairie mon-js2 en plus de mon-js (identique mais déclarant `js/mon-js2.js` plutôt que `js/mon-js.js`).
* Dans `src/Plugin/Block/ExempleContext.php`, au lieu de `'library' => ['exemple_context/mon-js']`, mettez `'library' => ['exemple_context/mon-js', 'exemple_context/mon-js2']`.

Ce que nous venons de faire vise à déclancher deux messages en cliquant sur notre bouton: "Ceci est déclanché lorsqu'on clique le bouton" et "Ceci est aussi déclanché lorsqu'on clique le bouton".

Suite à un `drush cr`, rechargez votre page et cliquez sur votre bouton.

Vous aurez uniquement une des deux alertes, pas les deux. C'est parce que `off()` retire _tous les événements sur clic_, pas juste celui dans le document actuel.

Retirons `.off()` de notre code dans `js/mon-js.js` et `js/mon-js2.js`, faisons un refresh en dur, et maintenant nous devrions avoir, à nouveau, une dizaine d'alertes, du moins sur Safari sur Mac.

## once(), une autre solution

Drupal inclut la librairie [`once()`](https://github.com/drupal/drupal/blob/bf4ae811643c6e50e5263e19f8eb28e123e4d855/core/assets/vendor/once/once.js) qui permet de sélectionner des items une seule fois. Voyons comment ça marche.

Dans `exemple_context.libraries.yml`, ajoutez aux librairies (mon-js et mon-js2) une nouvelle dépendance: `core/once` (ce n'est pas strictement nécessaire car core/once semble déjà être une dépendance de core/jquery, mais j'aime bien être précis). Lorsque nous sélectionnonons 'button.exemple-context', nous pouvons préciser que nous voulons le sélectionner une seule fois. Changeons nos documents JavaScript pour y ajouter `once()`;

### `js/mon-js.js` avec once()

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

### `js/mon-js2.js` avec once()

    (function ($) {
      Drupal.behaviors.ExempleContext2 = {
        attach: function () {
          $(once('mon-js2', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est aussi déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

## Testons le résultat dans Safari

Le premier arguemnt de `once()` est une identité arbitraire. Cela veut dire que si nous appelons:

    $(once('ceci-peut-etre-nimporte-quoi', 'button.exemple-context'))

la première fois, nous aurons un résultat. Toutefois, les fois subséquentes, nous aurons un résultat vide.

Ainsi, le fait que nous utilisons une identité de once() différente dans `mon-js.js` et `mon-js2.js`, fait que les deux click handlers seront appelés une seule fois chaque.

En cliquant sur notre bouton sur Safari, nous aurons deux phrases dans notre console JavaScript:

    [Log] Ceci est déclanché lorsqu'on clique le bouton (mon-js.js, line 6)
    [Log] Ceci est aussi déclanché lorsqu'on clique le bouton (mon-js2.js, line 6)

## Qu'arrive-t-il lorsqu'on manipule dynamiquement le markup?

### Modifions `templates/exemplecontext.html.twig`:

    <div class="exemple-context-group">
      <button type="button" class="ajouter-un-bouton">Ajouter un bouton</button>
      <button type="button" class="exemple-context">Cliquez-moi</button>
    </div>

### Modifions `js/mon-js.js`

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $(once('ajouter-un-bouton', 'button.ajouter-un-bouton'))
            .click(function() {
              var $button = $('<button type="button" class="exemple-context">Cliquez-moi</button>');
              $button.appendTo('.exemple-context-group');
            });
          // once() est à utiliser avec précaution!
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

Après un `drush cr`, rafraîchissons notre page.

Maintenant, nous pouvons ajouter autant de boutons qu'on veut. Ceci est pour illustrer ce qui arrive lorsqu'on modifie le markup de façon dynamique.

Le premier bouton "Cliquez-moi" déclanche nos actions (deux phrases dans notre console), mais les boutons que nous ajoutons dynamiquement avec le bouton "Ajouter un bouton" n'ont pas le comportement désiré.

## Réglons ça avec Drupal.attachBehaviors()

Lorsque le DOM est modifié, notre JavaScript custom n'y est pas attaché automatiquement. Nous devons en informer Drupal. Voici comment:

### Modifions, à nouveau  `js/mon-js.js`

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          console.log('Attaching ExempleContext');
          $(once('ajouter-un-bouton', 'button.ajouter-un-bouton'))
            .click(function() {
              const button = $('<button type="button" class="exemple-context">Cliquez-moi</button>');
              button.appendTo('.exemple-context-group');
              const buttonGroupJustModified = $('.exemple-context-group .exemple-context').last()[0];
              Drupal.attachBehaviors(buttonGroupJustModified);
            });
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

C'est quoi `buttonGroupJustModified`? On trouve l'élément du DOM qui correspond au groupe de bouton qu'on vient tout juste de modifier et on passe ça à `Drupal.attachBehaviors`.

Cela indique aux comportements Javascript de Drupal que seulement les boutons ont changé de ne pas considérer l'ensemble du markup, mais uniquement ce qui a changé.

Encore faut-il que notre JavaScript tienne compte de cette information.

### Modifions, à nouveau  `js/mon-js2.js`

Ajoutons le contexte à `Drupal.behaviors.ExempleContext2`:

    (function ($) {
      Drupal.behaviors.ExempleContext2 = {
        attach: function (context) {
          $(once('mon-js2', 'button.exemple-context', context))
            .click(function () {
              console.log("Ceci est aussi déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

Maintenant, qu'on soit sur Safari ou sur Chrome, nous aurons, chaque fois que nous cliquons un bouton "Cliquez-moi", deux messages dans notre console, exactement ce que nous voulons!

<!-- lang: en -->

If we want to add behaviour to a DOM element in Drupal, it can be useful to understand how `once()` and `context` work.

Let's take an example where a block displays a button, and some JavaScript adds a behaviour (event handler) which displays a message in the console when the button is clicked.

To begin, on a brand new Drupal installation, let's create a minimal `exemple_context` module which does what we want.

### `exemple_context.info.yml`

    name: Exemple de contexte
    type: module
    core_version_requirement: ^10 || ^11

### `exemple_context.libraries.yml`

    mon-js:
      js:
        js/mon-js.js: {}
      dependencies:
      - core/jquery

### `js/mon-js.js`

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $('button.exemple-context').click(function () {
            console.log("Ceci est déclanché lorsqu'on clique le bouton");
          });
        }
      };
    })(jQuery);

### `exemple_context.module`

    <?php

    function exemple_context_theme() {
      return [
        'exemplecontext' => [
          'variables' => [],
        ],
      ];
    }

### `templates/exemplecontext.html.twig`

    <button type="button" class="exemple-context">Cliquez-moi</button>

### `src/Plugin/Block/ExempleContext.php`

    <?php

    namespace Drupal\exemple_context\Plugin\Block;

    use Drupal\Core\Block\Attribute\Block;
    use Drupal\Core\Block\BlockBase;
    use Drupal\Core\StringTranslation\TranslatableMarkup;

    #[Block(
      id: "exemplecontext",
      admin_label: new TranslatableMarkup("Un exemple de context"),
    )]

    class ExempleContext extends BlockBase {
      public function build() {
        return [
          '#attached' => [
            'library' => ['exemple_context/mon-js'],
          ],
          '#theme' => 'exemplecontext',
        ];
      }
    }

## Install your block

Start by installing your module:

    drush en -y exemple_context

Next, let's look at our block:

* Go to /admin/structure/block
* In Content, click "Place block"
* Place "Un exemple de context"
* Visit the home page

## Test your button

On Safari on Mac, when you click "Cliquez-moi", you will see that the alert "Ceci est déclanché lorsqu'on clique le bouton" appears more than once, which is not the desired behaviour! (On Chrome on Mac, at least for me, the message "Ceci est déclanché lorsqu'on clique le bouton" appears only once, so let's do our tests on Safari. I presume that Chrome avoids installing the same click handler more than once.)

## A possible fix (don't do this!): off()

A small hack to `js/mon-js.js` seems to solve the problem:

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $('button.exemple-context')
            // off() enlève tous les événements click, pas juste le nôtre!
            .off()
            .click(function () {
              alert('Ceci est déclanché lorsqu'on clique le bouton');
            });
        }
      };
    })(jQuery);

Now, if you do a hard refresh (command-option-R on Safari on Mac, command-shift-R on Chrome on Mac...), your browser will load this latest version of the JavaScript, and your problem will _seem_ solved: the alert will appear only once on Safari.

To understand why this is a bad idea, imagine that other libraries also want to add click events to your button:

* Add a new file `js/mon-js2.js`, identical to `mon-js.js` but replacing 'Drupal.behaviors.ExempleContext' with 'Drupal.behaviors.ExempleContext2'; and replacing "Ceci est déclanché lorsqu'on clique le bouton" with "Ceci est aussi déclanché lorsqu'on clique le bouton".
* In `exemple_context.libraries.yml`, clone mon-js and declare a mon-js2 library in addition to mon-js (identical, but declaring `js/mon-js2.js` rather than `js/mon-js.js`).
* In `src/Plugin/Block/ExempleContext.php`, instead of `'library' => ['exemple_context/mon-js']`, put `'library' => ['exemple_context/mon-js', 'exemple_context/mon-js2']`.

What we just did is meant to trigger two messages when clicking our button: "Ceci est déclanché lorsqu'on clique le bouton" and "Ceci est aussi déclanché lorsqu'on clique le bouton".

After a `drush cr`, reload your page and click your button.

You will get only one of the two alerts, not both. This is because `off()` removes _all click events_, not just the one in the current file.

Let's remove `.off()` from our code in `js/mon-js.js` and `js/mon-js2.js`, do a hard refresh, and now we should once again have about ten alerts, at least on Safari on Mac.

## once(), another solution

Drupal includes the [`once()`](https://github.com/drupal/drupal/blob/bf4ae811643c6e50e5263e19f8eb28e123e4d855/core/assets/vendor/once/once.js) library, which makes it possible to select items only once. Let's see how it works.

In `exemple_context.libraries.yml`, add a new dependency to the libraries (mon-js and mon-js2): `core/once` (this is not strictly necessary because core/once already seems to be a dependency of core/jquery, but I like to be precise). When we select 'button.exemple-context', we can specify that we want to select it only once. Let's change our JavaScript files to add `once()`;

### `js/mon-js.js` with once()

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

### `js/mon-js2.js` with once()

    (function ($) {
      Drupal.behaviors.ExempleContext2 = {
        attach: function () {
          $(once('mon-js2', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est aussi déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

## Let's test the result in Safari

The first argument of `once()` is an arbitrary identifier. This means that if we call:

    $(once('ceci-peut-etre-nimporte-quoi', 'button.exemple-context'))

the first time, we will get a result. However, on subsequent calls, we will get an empty result.

Thus, because we use a different once() identifier in `mon-js.js` and `mon-js2.js`, the two click handlers will each be called only once.

When we click our button on Safari, we will have two sentences in our JavaScript console:

    [Log] Ceci est déclanché lorsqu'on clique le bouton (mon-js.js, line 6)
    [Log] Ceci est aussi déclanché lorsqu'on clique le bouton (mon-js2.js, line 6)

## What happens when we manipulate the markup dynamically?

### Let's modify `templates/exemplecontext.html.twig`:

    <div class="exemple-context-group">
      <button type="button" class="ajouter-un-bouton">Ajouter un bouton</button>
      <button type="button" class="exemple-context">Cliquez-moi</button>
    </div>

### Let's modify `js/mon-js.js`

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          $(once('ajouter-un-bouton', 'button.ajouter-un-bouton'))
            .click(function() {
              var $button = $('<button type="button" class="exemple-context">Cliquez-moi</button>');
              $button.appendTo('.exemple-context-group');
            });
          // once() est à utiliser avec précaution!
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

After a `drush cr`, let's refresh our page.

Now we can add as many buttons as we want. This is to illustrate what happens when the markup is modified dynamically.

The first "Cliquez-moi" button triggers our actions (two sentences in our console), but the buttons we add dynamically with the "Ajouter un bouton" button do not have the desired behaviour.

## Let's fix that with Drupal.attachBehaviors()

When the DOM is modified, our custom JavaScript is not attached to it automatically. We have to inform Drupal of the change. Here is how:

### Let's modify `js/mon-js.js` again

    (function ($) {
      Drupal.behaviors.ExempleContext = {
        attach: function () {
          console.log('Attaching ExempleContext');
          $(once('ajouter-un-bouton', 'button.ajouter-un-bouton'))
            .click(function() {
              const button = $('<button type="button" class="exemple-context">Cliquez-moi</button>');
              button.appendTo('.exemple-context-group');
              const buttonGroupJustModified = $('.exemple-context-group .exemple-context').last()[0];
              Drupal.attachBehaviors(buttonGroupJustModified);
            });
          $(once('mon-js', 'button.exemple-context'))
            .click(function () {
              console.log("Ceci est déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

What is `buttonGroupJustModified`? We find the DOM element which corresponds to the button group we just modified, and we pass it to `Drupal.attachBehaviors`.

This tells Drupal's JavaScript behaviours that only the buttons have changed, so they should not consider the entire markup, but only what has changed.

Our JavaScript still has to take this information into account.

### Let's modify `js/mon-js2.js` again

Let's add the context to `Drupal.behaviors.ExempleContext2`:

    (function ($) {
      Drupal.behaviors.ExempleContext2 = {
        attach: function (context) {
          $(once('mon-js2', 'button.exemple-context', context))
            .click(function () {
              console.log("Ceci est aussi déclanché lorsqu'on clique le bouton");
            });
        }
      };
    })(jQuery);

Now, whether we are on Safari or Chrome, every time we click a "Cliquez-moi" button, we will have two messages in our console, exactly what we want!
