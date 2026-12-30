---
title: Can the exact same module code run on Drupal 7 and 8?
translated_title: "Le même code de module peut-il fonctionner sur Drupal 7 et 8?"
id: 7b285da4
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - planet
  - blog
permalink: /blog/7b285da4/same-module-drupal-7-and-8/
redirect_from:
  - /blog/7b285da4/
  - /node/7b285da4/
---

<!-- lang: en -->

As the maintainer of [Realistic Dummy Content](http://drupal.org/project/realistic_dummy_content), having procrastinated long and hard before releasing a Drupal 8 version, I decided to leave my (admittedly inelegant) logic intact and abstract away the Drupal 7 code, with the goal of plugging in Drupal 7 or 8 code at runtime.

Example original Drupal 7 code
-----

    // Some logic.
    $updated_file = file_save($drupal_file);
    // More logic.

Example updated code
-----

Here is a simplified example of how the updated code might look:

    // Some logic.
    $updated_file = Framework::instance()->fileSave($drupal_file);
    // More logic.

    abstract class Framework {

      static function instance() {
        if (!$this->instance) {
          if (defined('VERSION')) {
            $this->instance = new Drupal7();
          }
          else {
            $this->instance = new Drupal8();
          }
        }
        return $this->instance;
      }

      abstract function fileSave($drupal_file);

    }

    class Drupal8 extends Framework {
      public function fileSave($drupal_file) {
        $drupal_file->save();
        return $drupal_file;
      }
    }

    class Drupal7 extends Framework {
      public function fileSave($drupal_file) {
        return file_save($drupal_file);
      }
    }

Once I have defined fileSave(), I can simply replace every instance of file_save() in my legacy code with Framework::instance()->fileSave().

In theory, I can then identify all Drupal 7 code my module and abstract it away.

Automated testing
-----

As long as I _surgically_ replace Drupal 7 code such as `file_save()` with "universal" code such `Framework::instance()->fileSave()`, _without doing anything else, without giving in the impulse of "improving" the code_, I can theoretically only test `Framework::instance()->fileSave()` itself on Drupal 7 and Drupal 8, and as long as both versions are the same, my underlying code should work. My approach to automated tests is: if it works and you're not changing it, there is no need to test it.

Still, I want to make sure my framework-specific code works as expected. To set up my testing environment, I have used Docker-compose to set up three containers: Drupal 7, Drupal 8; and MySQL. I then have a script which builds the sites, installs my module on each, then run a `selftest()` function which can test the abstracted function such as `fileSave()` and make sure they work.

This can then be [run on a continuous integration platform such as Circle CI](https://circleci.com/gh/dcycle/realistic_dummy_content) which generates a cool badge:

[![CircleCI](https://circleci.com/gh/dcycle/realistic_dummy_content.svg?style=svg)](https://circleci.com/gh/dcycle/realistic_dummy_content)

Extending to Backdrop
-----

Once your module is structured in this way, it is relatively easy to add new related frameworks, and I'm much more comfortable releasing a Drupal 9 update in 2021 (or whenever it's ready).

I have included experimental Backdrop code in Realistic Dummy Content to prove the point. [Backdrop](https://backdropcms.org) is a fork of Drupal 7.

    abstract class Framework {
      static function instance() {
        if (!$this->instance) {
          if (defined('BACKDROP_BOOTSTRAP_SESSION')) {
            $this->instance = new Backdrop();
          }
          elseif (defined('VERSION')) {
            $this->instance = new Drupal7();
          }
          else {
            $this->instance = new Drupal8();
          }
        }
        return $this->instance;
      }
    }

    // Most of Backdrop's API is identical to D7, so we can only override
    // what differs, such as fileSave().
    class Backdrop extends Drupal7 {
      public function fileSave($drupal_file) {
        file_save($drupal_file);
        // Unlike Drupal 7, Backdrop returns a result code, not the file itself,
        // in file_save(). We are expecting the file object.
        return $drupal_file;
      }
    }

Disadvantages of this approach
-----

Having just released [Realisic Dummy Content](http://drupal.org/project/realistic_dummy_content) 7.x-2.0-beta1 and 8.x-2.0-beta1 (which are identical), I can safely say that this approach was a lot more time-consuming than I initially thought.

**Drupal 7 class autoloading** is incompatible with Drupal 8 autoloading. In Drupal 7, classes cannot (to my knowledge) use namespaces, and must be added to the `.info` file, like this:

    files[] = includes/MyClass.php

Once that is done, you can define MyClass in `includes/MyClass.php`, then use `MyClass` anywhere you want in your code.

Drupal 8 uses [PSR-4 autoloading with namespaces](https://www.drupal.org/docs/develop/coding-standards/psr-4-namespaces-and-autoloading-in-drupal-8), so I decided to create my own autoloader to use the same system in Drupal 7, something like:

    spl_autoload_register(function ($class_name) {
      if (defined('VERSION')) {
        // We are in Drupal 7.
        $parts = explode('\\', $class_name);
        // Remove "Drupal" from the beginning of the class name.
        array_shift($parts);
        $module = array_shift($parts);
        $path = 'src/' . implode('/', $parts);
        if ($module == 'MY_MODULE_NAME') {
          module_load_include('php', $module, $path);
        }
      }
    });

**Hooks** have different signatures in Drupal 7 and 8; in my case I was lucky and the only hook I need for Drupal 7 and 8 is `hook_entity_presave()` which has a similar signature and can be abstracted.

**Deeply-nested associative arrays** are a staple of Drupal 7, so a lot of legacy code expects this type of data. Shoehorning Drupal 8 to output something like Drupal 7's `field_info_fields()`, for example, was a painful experience:

    public function fieldInfoFields() {
      $return = array();
      $field_map = \Drupal::entityManager()->getFieldMap();
      foreach ($field_map as $entity_type => $fields) {
        foreach ($fields as $field => $field_info) {
          $return[$field]['entity_types'][$entity_type] = $entity_type;
          $return[$field]['field_name'] = $field;
          $return[$field]['type'] = $field_info['type'];
          $return[$field]['bundles'][$entity_type] = $field_info['bundles'];
        }
      }
      return $return;
    }

Finally, making Drupal 8 work like Drupal 7 makes it hard to use Drupal 8's advanced features such as Plugins. However, once your module is "universal", adding Drupal 8-specific functionality might be an option.

Using this approach for website upgrades
-----

This approach might remove a lot of the risk associated with complex site upgrades. Let's say I have a Drupal 7 site with a few custom modules: each module can be made "universal" in this way. If automated tests are added for all subsequent development, migrating the functionality to Drupal 8 might be less painful.

A fun proof of concept, or real value?
-----

I've been toying with this approach for some time, and had a good time (yes, that's my definition of a good time!) implementing it, but it's not for everyone or every project. If your usecase includes preserving legacy functionality without leveraging Drupal 8's modern features, while reducing risk, it can have value though. The jury is still out on whether maintaining a single universal branch will really be more efficient than maintaining two separate branches for Realistic Dummy Content, and whether the approach can reduce risk during site upgrades of legacy custom code, which I plan to try on my next upgrade project.

<!-- lang: fr -->

Comme mainteneur de [Realistic Dummy Content](http://drupal.org/project/realistic_dummy_content), ayant longuement procrastiné avant de publier une version Drupal 8, j'ai décidé de laisser intacte ma logique (peu élégante, je l'avoue) et d'abstraire le code Drupal 7, dans le but de brancher du code Drupal 7 ou 8 à l'exécution.

Exemple de code Drupal 7 original
-----

    // Some logic.
    $updated_file = file_save($drupal_file);
    // More logic.

Exemple de code mis à jour
-----

Voici un exemple simplifié de ce à quoi pourrait ressembler le code mis à jour :

    // Some logic.
    $updated_file = Framework::instance()->fileSave($drupal_file);
    // More logic.

    abstract class Framework {

      static function instance() {
        if (!$this->instance) {
          if (defined('VERSION')) {
            $this->instance = new Drupal7();
          }
          else {
            $this->instance = new Drupal8();
          }
        }
        return $this->instance;
      }

      abstract function fileSave($drupal_file);

    }

    class Drupal8 extends Framework {
      public function fileSave($drupal_file) {
        $drupal_file->save();
        return $drupal_file;
      }
    }

    class Drupal7 extends Framework {
      public function fileSave($drupal_file) {
        return file_save($drupal_file);
      }
    }

Une fois fileSave() définie, je peux simplement remplacer chaque instance de file_save() dans mon ancien code par Framework::instance()->fileSave().

En théorie, je peux ensuite repérer tout le code Drupal 7 de mon module et l'abstraire.

Tests automatisés
-----

Tant que je remplace _chirurgicalement_ du code Drupal 7 comme `file_save()` par du code « universel » comme `Framework::instance()->fileSave()`, _sans rien faire d'autre, sans céder à l'impulsion d'« améliorer » le code_, je peux théoriquement ne tester que `Framework::instance()->fileSave()` elle-même sur Drupal 7 et Drupal 8; tant que les deux versions sont équivalentes, mon code sous-jacent devrait fonctionner. Mon approche des tests automatisés est la suivante : si cela fonctionne et que vous ne le changez pas, il n'est pas nécessaire de le tester.

Je veux quand même m'assurer que mon code propre à chaque cadre fonctionne comme prévu. Pour mettre en place mon environnement de test, j'ai utilisé Docker-compose pour créer trois conteneurs : Drupal 7, Drupal 8 et MySQL. J'ai ensuite un script qui construit les sites, installe mon module sur chacun, puis exécute une fonction `selftest()` qui peut tester les fonctions abstraites comme `fileSave()` et s'assurer qu'elles fonctionnent.

Cela peut ensuite être [exécuté sur une plateforme d'intégration continue comme Circle CI](https://circleci.com/gh/dcycle/realistic_dummy_content), qui génère un beau badge :

[![CircleCI](https://circleci.com/gh/dcycle/realistic_dummy_content.svg?style=svg)](https://circleci.com/gh/dcycle/realistic_dummy_content)

Étendre à Backdrop
-----

Une fois votre module structuré de cette façon, il est relativement facile d'ajouter de nouveaux cadres apparentés, et je suis beaucoup plus à l'aise à l'idée de publier une mise à jour pour Drupal 9 en 2021 (ou lorsqu'il sera prêt).

J'ai inclus du code expérimental pour Backdrop dans Realistic Dummy Content pour le prouver. [Backdrop](https://backdropcms.org) est un fork de Drupal 7.

    abstract class Framework {
      static function instance() {
        if (!$this->instance) {
          if (defined('BACKDROP_BOOTSTRAP_SESSION')) {
            $this->instance = new Backdrop();
          }
          elseif (defined('VERSION')) {
            $this->instance = new Drupal7();
          }
          else {
            $this->instance = new Drupal8();
          }
        }
        return $this->instance;
      }
    }

    // Most of Backdrop's API is identical to D7, so we can only override
    // what differs, such as fileSave().
    class Backdrop extends Drupal7 {
      public function fileSave($drupal_file) {
        file_save($drupal_file);
        // Unlike Drupal 7, Backdrop returns a result code, not the file itself,
        // in file_save(). We are expecting the file object.
        return $drupal_file;
      }
    }

Inconvénients de cette approche
-----

Venant tout juste de publier [Realistic Dummy Content](http://drupal.org/project/realistic_dummy_content) 7.x-2.0-beta1 et 8.x-2.0-beta1 (qui sont identiques), je peux affirmer sans crainte que cette approche a demandé beaucoup plus de temps que je ne le pensais au départ.

**Le chargement automatique des classes de Drupal 7** est incompatible avec celui de Drupal 8. Dans Drupal 7, les classes ne peuvent pas (à ma connaissance) utiliser d'espaces de noms, et doivent être ajoutées au fichier `.info`, comme ceci :

    files[] = includes/MyClass.php

Une fois cela fait, vous pouvez définir MyClass dans `includes/MyClass.php`, puis utiliser `MyClass` partout dans votre code.

Drupal 8 utilise le [chargement automatique PSR-4 avec des espaces de noms](https://www.drupal.org/docs/develop/coding-standards/psr-4-namespaces-and-autoloading-in-drupal-8); j'ai donc décidé de créer mon propre chargeur automatique pour utiliser le même système dans Drupal 7, quelque chose comme :

    spl_autoload_register(function ($class_name) {
      if (defined('VERSION')) {
        // We are in Drupal 7.
        $parts = explode('\\', $class_name);
        // Remove "Drupal" from the beginning of the class name.
        array_shift($parts);
        $module = array_shift($parts);
        $path = 'src/' . implode('/', $parts);
        if ($module == 'MY_MODULE_NAME') {
          module_load_include('php', $module, $path);
        }
      }
    });

**Les hooks** ont des signatures différentes dans Drupal 7 et 8; dans mon cas, j'ai eu de la chance, et le seul hook dont j'ai besoin pour Drupal 7 et 8 est `hook_entity_presave()`, qui a une signature semblable et peut être abstrait.

**Les tableaux associatifs profondément imbriqués** sont un élément de base de Drupal 7; beaucoup d'ancien code s'attend donc à ce type de données. Forcer Drupal 8 à produire quelque chose comme le `field_info_fields()` de Drupal 7, par exemple, a été une expérience pénible :

    public function fieldInfoFields() {
      $return = array();
      $field_map = \Drupal::entityManager()->getFieldMap();
      foreach ($field_map as $entity_type => $fields) {
        foreach ($fields as $field => $field_info) {
          $return[$field]['entity_types'][$entity_type] = $entity_type;
          $return[$field]['field_name'] = $field;
          $return[$field]['type'] = $field_info['type'];
          $return[$field]['bundles'][$entity_type] = $field_info['bundles'];
        }
      }
      return $return;
    }

Enfin, faire fonctionner Drupal 8 comme Drupal 7 rend difficile l'utilisation des fonctionnalités avancées de Drupal 8, comme les Plugins. Cependant, une fois votre module « universel », ajouter des fonctionnalités propres à Drupal 8 pourrait être une option.

Utiliser cette approche pour la mise à niveau de sites web
-----

Cette approche pourrait éliminer une grande partie du risque lié aux mises à niveau de sites complexes. Disons que j'ai un site Drupal 7 avec quelques modules sur mesure : chaque module peut être rendu « universel » de cette façon. Si des tests automatisés sont ajoutés pour tout développement ultérieur, migrer les fonctionnalités vers Drupal 8 pourrait être moins pénible.

Une preuve de concept amusante, ou une vraie valeur?
-----

Je joue avec cette approche depuis un certain temps, et j'ai eu bien du plaisir (oui, c'est ma définition du plaisir!) à la mettre en œuvre, mais elle ne convient pas à tout le monde ni à tous les projets. Si votre cas d'utilisation consiste à préserver d'anciennes fonctionnalités sans tirer parti des fonctionnalités modernes de Drupal 8, tout en réduisant les risques, elle peut toutefois avoir de la valeur. Il reste à voir si maintenir une seule branche universelle sera réellement plus efficace que maintenir deux branches séparées pour Realistic Dummy Content, et si cette approche peut réduire les risques lors de la mise à niveau de sites ayant de l'ancien code sur mesure, ce que je prévois d'essayer dans mon prochain projet de mise à niveau.
