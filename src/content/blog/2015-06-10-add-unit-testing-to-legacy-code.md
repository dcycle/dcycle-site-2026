---
title: Add unit testing to legacy code
translated_title: "Ajouter des tests unitaires à du code patrimonial"
id: 94
image: patent-us34363a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1433947259
tags:
  - blog
  - planet
permalink: /blog/94/add-unit-testing-legacy-code/
redirect_from:
  - /blog/94/
  - /node/94/
---

<!-- lang: en -->

**Edit, this blog post is deprecated, see [blog.dcycle.com/unit](/en/blog/2019-10-16/unit-testing/) instead!**

To me, modern code must be tracked by a continuous integration server, and must have automated tests. Anything else is legacy code, even if it was rolled out this morning.

In the last year, I have adopted a policy of never modifying any legacy code, because even a one-line change can have unanticipated effects on functionality, plus there is no guarantee that you won't be re-fixing the same problem in 6 months.

This article will focus on a simple technique I use to bring legacy Drupal code under a test harness (hence transforming it into modern code), which is my first step before working on it.

Unit vs. functional testing
-----

If you have already written automated tests for Drupal, you know about Simpletest and the concept of functional web-request tests with a temporary database: the vast majority of tests written for Drupal 7 code are based on the `DrupalWebTestCase`, which builds a Drupal site from scratch, often installing something like a [site deployment module](/en/blog/44/what-site-deployment-module/), using a temporary database, and then allows your test to make web requests to that interface. It's all automatic and temporary environments are destroyed when tests are done.

It's great, it really simulates how your site is used, but it has some drawbacks: first, it's a bit of a pain to set up: your continuous integration server needs to have a LAMP stack or spin up Vagrant boxes or Docker containers, you need to set up virtual hosts for your code, and most importantly, it's very time-consuming, because each test case in each test class creates a brand new Drupal site, installs your modules, and destroys the environment.

(I even had to [write a module, Simpletest Turbo](https://www.drupal.org/project/simpletest_turbo), to perform some caching, or else my tests were taking hours to run (at which point everyone starts ignoring them) -- but that is just a stopgap measure.)

Unit tests, on the other hand, don't require a database, don't do web requests, and are lightning fast, often running in less than a second.

This article will detail how I use unit testing on legacy code.

Typical legacy code
-----

Typically, you will be asked to make a "small change" to a function which is often 200+ lines long, and uses global variables, performs database requests, and REST calls to external services. But I'm not judging the authors of such code -- more often than not, `git blame` tells me that I wrote it myself.

For the purposes of our example, let's imagine that you are asked to make change to a function which returns a "score" for the current user.

    function mymodule_user_score() {
      global $user;
      $user = user_load($user->uid);
      $node = node_load($user->field_score_nid['und'][0]['value']);
      return $node->field_score['und'][0]['value'];
    }

This example is not too menacing, but it's still not unit testable: the function calls the database, and uses global variables.

Now, the above function is not very elegant; our first task is to ignore our impulse to improve it. Remember: we're not going to even touch any code that's not under a test harness.

As mentioned above, we could write a subclass of `DrupalWebTestCase` which provisions a database, we could create a node, a user, populate it, and then run the function.

But we would rather write a unit test, which does not need externalities like the database or global variables.

But our function _depends_ on externalities! How can we ignore them? We'll use a technique called *dependency injection*. There are several approaches to dependency injection; and Drupal 8 code supports it very well with PHPUnit; but we'll use a simple implementation which requires the following steps:

 * Move the code to a class method
 * Move dependencies into their own methods
 * Write a subclass replaces dependencies (not logic) with mock implementations
 * Write a test
 * Then, _and only then_, make the "small change" requested by the client

Let's get started!

Move the code to a class method
-----

For dependency to work, we need to put the above code in a class, so our code will now look like this:

    class MyModuleUserScore {
      function mymodule_user_score() {
        global $user;
        $user = user_load($user->uid);
        $node = node_load($user->field_score_nid['und'][0]['value']);
        return $node->field_score['und'][0]['value'];
      }
    }

    function mymodule_user_score() {
      $score = new MyModuleUserScore();
      return $score->mymodule_user_score();
    }


That wasn't that hard, right? I like to keep each of my classes in its own file, but for simplicity's sake let's assume everything is in the same file.

Move dependencies into their own methods
-----

There are a few dependencies in this function: `global $user`, `user_load()`, and `node_load()`. All of these are not available to unit tests, so we need to move them out of the function, like this:

    class MyModuleUserScore {
      function mymodule_user_score() {
        $user = $this->globalUser();
        $user = $this->user_load($user->uid);
        $node = $this->node_load($user->field_score_nid['und'][0]['value']);
        return $node->field_score['und'][0]['value'];
      }

      function globalUser() {
        return global $user;
      }

      function user_load($uid) {
        return user_load($uid);
      }

      function node_load($nid) {
        return node_load($nid);
      }

    }

Your dependency methods should generally only contain one line. The above code should behave in exactly the same way as the original.

Override dependencies in a subclass
-----

Our next step will be to provide mock versions of our dependencies. The trick here is to make our mock versions return values which are expected by the main function. For example, we can surmise that our user is expected to have a `field_score_nid`, which is expected to contain a valid node id. We can also make similar assumptions about how our node is structured. Let's make mock responses with these assumptions:

    class MyModuleUserScoreMock extends MyModuleUserScore {
      function globalUser() {
        return (object) array(
          'uid' => 123,
        );
      }

      function user_load($uid) {
        if ($uid == 123) {
          return (object) array {
            field_score_nid => array(
              LANGUAGE_NONE => array(
                array(
                  'value' => 234,
                ),
              ),
            ),
          }
        }
      }

      function node_load($nid) {
        if ($nid == 234) {
          return (object) array {
            field_score => array(
              LANGUAGE_NONE => array(
                array(
                  'value' => 3000,
                ),
              ),
            ),
          }
        }
      }

    }

Notice that our return values are not meant to be complete: they only contain the minimal data expected by our function: our mock user object does not even contain a `uid` property! But that does not matter, because our function is not expecting it.

Write a test
-----

It is now possible to write a unit test for our logic without requiring the database. You can copy the contents of [this sample unit test](/en/blog/37/basic-unit-test/) to your module folder as mymodule.test, add `files[] = mymodule.test` to your `mymodule.info`, enable the `simpletest` modules and clear your cache.

There remains the task of actually writing the test: in your `testModule()` function, the following lines will do:

    public function testModule() {
      // load the file or files where your classes are located. This can
      // also be done in the setUp() function.
      module_load_include('module', 'mymodule');

      $score = new MyModuleUserScoreMock();
      $this->assertTrue($score->mymodule_user_score() == 3000, 'User score function returns the expected score');
    }

Run your test
-----

All that's left now is to run your test:

    php ./scripts/run-tests.sh --class mymoduleTestCase

Then add above line to your continuous integration server to make sure you're notified when someone breaks it.

Your code is now ready to be fixed
-----

Now, when your client asks for a small or big change, you can use test-driven development to implement it. For example, let's say your client wants all scores to be multiplied by 10 (30000 should be the score when 3000 is the value in the node):

 * First, modify your unit test to make sure it fails: make the test expect 30000 instead of 3000
 * Next, change your code iteratively until your test passes.

What's next
-----

This has been a very simple introduction to dependency injection and unit testing for legacy code: if you want to do even more, you can make your Mock subclass as complex as you wish, simulating corrupt data, nodes which don't load, and so on.

I highly recommend getting familiar with PHPUnit, which is part of Drupal 8, and which takes dependency injection to a whole new level: Juan Treminio's ["Unit Testing Tutorial Part I: Introduction to PHPUnit", March 1, 2013](https://jtreminio.com/2013/03/unit-testing-tutorial-introduction-to-phpunit/) is the best introduction I've found.

I do not recommend doing away entirely with functional, database, and web tests, but a layered approach where most of your tests are unit tests, and you limit the use of functional tests, will allow you to keep your test runs below an acceptable duration, making them all the more useful, and increasing the overall quality of new and even legacy code.

<!-- lang: fr -->

**Mise à jour : cet article est désuet, voir plutôt [blog.dcycle.com/unit](/fr/blogue/2019-10-16/unit-testing/)!**

Pour moi, le code moderne doit être suivi par un serveur d'intégration continue et avoir des tests automatisés. Tout le reste est du code patrimonial (legacy), même s'il a été livré ce matin.

Depuis un an, j'ai adopté pour politique de ne jamais modifier de code patrimonial, parce que même un changement d'une ligne peut avoir des effets imprévus sur les fonctionnalités, et que rien ne garantit que vous n'aurez pas à corriger le même problème dans 6 mois.

Cet article porte sur une technique simple que j'utilise pour placer du code Drupal patrimonial sous un harnais de test (et donc le transformer en code moderne), ce qui est ma première étape avant d'y travailler.

Tests unitaires et tests fonctionnels
-----

Si vous avez déjà écrit des tests automatisés pour Drupal, vous connaissez Simpletest et le concept de tests fonctionnels par requêtes web avec une base de données temporaire : la grande majorité des tests écrits pour du code Drupal 7 sont basés sur `DrupalWebTestCase`, qui construit un site Drupal à partir de zéro, installe souvent quelque chose comme un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), avec une base de données temporaire, puis permet à votre test de faire des requêtes web à cette interface. Tout est automatique, et les environnements temporaires sont détruits une fois les tests terminés.

C'est formidable, cela simule vraiment la façon dont votre site est utilisé, mais il y a des inconvénients : d'abord, c'est un peu pénible à mettre en place; votre serveur d'intégration continue doit avoir une pile LAMP ou démarrer des machines Vagrant ou des conteneurs Docker, vous devez configurer des hôtes virtuels pour votre code et, surtout, cela prend beaucoup de temps, parce que chaque cas de test de chaque classe de test crée un tout nouveau site Drupal, installe vos modules, et détruit l'environnement.

(J'ai même dû [écrire un module, Simpletest Turbo](https://www.drupal.org/project/simpletest_turbo), pour faire un peu de mise en cache, sinon mes tests prenaient des heures à s'exécuter (et tout le monde commence alors à les ignorer) -- mais ce n'est qu'une mesure provisoire.)

Les tests unitaires, en revanche, n'exigent pas de base de données, ne font pas de requêtes web, et sont rapides comme l'éclair, s'exécutant souvent en moins d'une seconde.

Cet article explique en détail comment j'utilise les tests unitaires sur du code patrimonial.

Du code patrimonial typique
-----

Généralement, on vous demandera de faire un « petit changement » à une fonction souvent longue de plus de 200 lignes, qui utilise des variables globales et fait des requêtes de base de données et des appels REST à des services externes. Mais je ne juge pas les auteurs d'un tel code -- le plus souvent, `git blame` me dit que c'est moi qui l'ai écrit.

Pour les besoins de notre exemple, imaginons qu'on vous demande de changer une fonction qui retourne un « score » pour l'utilisateur actuel.

    function mymodule_user_score() {
      global $user;
      $user = user_load($user->uid);
      $node = node_load($user->field_score_nid['und'][0]['value']);
      return $node->field_score['und'][0]['value'];
    }

Cet exemple n'est pas trop menaçant, mais il ne peut toujours pas être testé de façon unitaire : la fonction appelle la base de données et utilise des variables globales.

Maintenant, la fonction ci-dessus n'est pas très élégante; notre première tâche est d'ignorer notre envie de l'améliorer. Rappelez-vous : nous ne toucherons même pas à du code qui n'est pas sous un harnais de test.

Comme mentionné plus haut, nous pourrions écrire une sous-classe de `DrupalWebTestCase` qui met en place une base de données, créer un nœud et un utilisateur, les remplir, puis exécuter la fonction.

Mais nous préférons écrire un test unitaire, qui n'a pas besoin d'éléments externes comme la base de données ou des variables globales.

Mais notre fonction _dépend_ d'éléments externes! Comment pouvons-nous les ignorer? Nous utiliserons une technique appelée *injection de dépendances*. Il existe plusieurs approches de l'injection de dépendances, et le code Drupal 8 la prend très bien en charge avec PHPUnit; mais nous utiliserons une mise en œuvre simple qui comprend les étapes suivantes :

 * Déplacer le code dans une méthode de classe
 * Déplacer les dépendances dans leurs propres méthodes
 * Écrire une sous-classe qui remplace les dépendances (pas la logique) par des versions fictives
 * Écrire un test
 * Puis, _et seulement alors_, faire le « petit changement » demandé par le client

Commençons!

Déplacer le code dans une méthode de classe
-----

Pour que l'injection de dépendances fonctionne, nous devons mettre le code ci-dessus dans une classe; notre code ressemblera donc à ceci :

    class MyModuleUserScore {
      function mymodule_user_score() {
        global $user;
        $user = user_load($user->uid);
        $node = node_load($user->field_score_nid['und'][0]['value']);
        return $node->field_score['und'][0]['value'];
      }
    }

    function mymodule_user_score() {
      $score = new MyModuleUserScore();
      return $score->mymodule_user_score();
    }


Ce n'était pas si difficile, n'est-ce pas? J'aime garder chacune de mes classes dans son propre fichier, mais par souci de simplicité, supposons que tout est dans le même fichier.

Déplacer les dépendances dans leurs propres méthodes
-----

Il y a quelques dépendances dans cette fonction : `global $user`, `user_load()` et `node_load()`. Aucune n'est disponible dans les tests unitaires; nous devons donc les sortir de la fonction, comme ceci :

    class MyModuleUserScore {
      function mymodule_user_score() {
        $user = $this->globalUser();
        $user = $this->user_load($user->uid);
        $node = $this->node_load($user->field_score_nid['und'][0]['value']);
        return $node->field_score['und'][0]['value'];
      }

      function globalUser() {
        return global $user;
      }

      function user_load($uid) {
        return user_load($uid);
      }

      function node_load($nid) {
        return node_load($nid);
      }

    }

Vos méthodes de dépendance ne devraient généralement contenir qu'une seule ligne. Le code ci-dessus devrait se comporter exactement comme l'original.

Remplacer les dépendances dans une sous-classe
-----

Notre prochaine étape sera de fournir des versions fictives de nos dépendances. L'astuce est de faire en sorte que nos versions fictives retournent des valeurs auxquelles s'attend la fonction principale. Par exemple, nous pouvons supposer que notre utilisateur devrait avoir un `field_score_nid`, qui devrait contenir un identifiant de nœud valide. Nous pouvons aussi faire des suppositions semblables sur la structure de notre nœud. Créons des réponses fictives à partir de ces suppositions :

    class MyModuleUserScoreMock extends MyModuleUserScore {
      function globalUser() {
        return (object) array(
          'uid' => 123,
        );
      }

      function user_load($uid) {
        if ($uid == 123) {
          return (object) array {
            field_score_nid => array(
              LANGUAGE_NONE => array(
                array(
                  'value' => 234,
                ),
              ),
            ),
          }
        }
      }

      function node_load($nid) {
        if ($nid == 234) {
          return (object) array {
            field_score => array(
              LANGUAGE_NONE => array(
                array(
                  'value' => 3000,
                ),
              ),
            ),
          }
        }
      }

    }

Remarquez que nos valeurs de retour ne sont pas censées être complètes : elles ne contiennent que les données minimales attendues par notre fonction; notre objet utilisateur fictif ne contient même pas de propriété `uid`! Mais c'est sans importance, parce que notre fonction ne s'y attend pas.

Écrire un test
-----

Il est maintenant possible d'écrire un test unitaire pour notre logique sans avoir besoin de la base de données. Vous pouvez copier le contenu de [cet exemple de test unitaire](/fr/blogue/37/basic-unit-test/) dans le dossier de votre module sous le nom mymodule.test, ajouter `files[] = mymodule.test` à votre `mymodule.info`, activer le module `simpletest` et vider votre cache.

Il reste à écrire le test lui-même : dans votre fonction `testModule()`, les lignes suivantes feront l'affaire :

    public function testModule() {
      // load the file or files where your classes are located. This can
      // also be done in the setUp() function.
      module_load_include('module', 'mymodule');

      $score = new MyModuleUserScoreMock();
      $this->assertTrue($score->mymodule_user_score() == 3000, 'User score function returns the expected score');
    }

Exécuter votre test
-----

Il ne reste plus qu'à exécuter votre test :

    php ./scripts/run-tests.sh --class mymoduleTestCase

Ajoutez ensuite la ligne ci-dessus à votre serveur d'intégration continue pour être averti lorsque quelqu'un le brise.

Votre code est maintenant prêt à être corrigé
-----

Maintenant, lorsque votre client demande un petit ou un grand changement, vous pouvez utiliser le développement piloté par les tests pour le mettre en œuvre. Par exemple, disons que votre client veut que tous les scores soient multipliés par 10 (30000 devrait être le score lorsque la valeur dans le nœud est 3000) :

 * D'abord, modifiez votre test unitaire pour vous assurer qu'il échoue : faites en sorte que le test s'attende à 30000 au lieu de 3000
 * Ensuite, changez votre code de façon itérative jusqu'à ce que votre test réussisse.

Et ensuite
-----

Ceci était une introduction très simple à l'injection de dépendances et aux tests unitaires pour du code patrimonial : si vous voulez en faire encore plus, vous pouvez rendre votre sous-classe fictive aussi complexe que vous le voulez, en simulant des données corrompues, des nœuds qui ne se chargent pas, et ainsi de suite.

Je recommande fortement de vous familiariser avec PHPUnit, qui fait partie de Drupal 8 et qui amène l'injection de dépendances à un tout autre niveau : [« Unit Testing Tutorial Part I: Introduction to PHPUnit », de Juan Treminio, 1er mars 2013](https://jtreminio.com/2013/03/unit-testing-tutorial-introduction-to-phpunit/), est la meilleure introduction que j'aie trouvée.

Je ne recommande pas d'éliminer complètement les tests fonctionnels, de base de données et web, mais une approche par couches, où la plupart de vos tests sont unitaires et où vous limitez l'usage des tests fonctionnels, vous permettra de garder la durée de vos tests à un niveau acceptable, ce qui les rend d'autant plus utiles, et d'augmenter la qualité globale du code nouveau et même du code patrimonial.
