---
title: 'Case study: installing mock objects for testing Drupal-Nuxeo synchronisation'
translated_title: "Étude de cas : installer des objets simulés pour tester la synchronisation Drupal-Nuxeo"
id: 38
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1384357278
tags:
  - blog
  - planet
permalink: /blog/38/case-study-installing-mock-objects-testing-drupal-nuxeo-synchronisation/
redirect_from:
  - /blog/38/
  - /node/38/
---

<!-- lang: en -->

I recently inherited a Drupal project which periodically imported content from a [Nuxeo](https://www.nuxeo.com/en) server, synchronizing it with Drupal nodes, thus creating, updating and deleting nodes as need be. Nuxeo content was in no case modified by Drupal.

The Nuxeo server was set up by a third-party provider with whom I had no contact.

The site was not using mock objects or automated testing. A custom Drupal module was used, which leveraged the [CMIS](https://drupal.org/project/cmis) module.

A series of problems were occurring with the setup, among them:

 * Nuxeo Categories were supposed to map to Drupal taxonomy terms, but if a category was deleted from Nuxeo, the corresponding taxonomy term was not removed from the node in Drupal
 * If more than one category was added to a Nuxeo content, only the first was imported to Drupal
 * The site used what seemed like a [custom implementation](http://stackoverflow.com/questions/19684281) of the Nuxeo API, so it was hard to get help from the community. The custom implementation returns Nuxeo content IDs for some contents and Nuxeo revision IDs for others. After some testing, I did not manage to figure out in which circumstances content IDs or revision IDs were used.
 * The Nuxeo server's clock was a few minutes late, and the custom module was comparing timestamps rather than revision numbers. As a result, if a Nuxeo content was modified less than five minutes after its previous modification, synchronisation did not occur correctly.

These problems had a common symptom from the client's perspective: "synchronisation does not happen correctly". They also caused a common emotion: frustration.

In order to implement a robust fix, trial and error was not enough. Here are the steps I followed to reproduce the problems, implement testing, and finally fix them.

Step 1: Have a staging environment on the remote system
=======================================================

Making sure I had access to a "staging" nuxeo folder allowed me do do testing without messing up production data; I could also control the number of content items, making testing that much faster. This was a convenient stop-gap measure until I could set up mock objects and internal testing.

Step 2: Have a local dev environment of the site
================================================

This might go without saying, but of course you should have a local environment before attempting to modify Drupal. We use git for version control, and I just grabbed a copy of the production database to my local dev site. Because Drupal is only reading Nuxeo data, not modifying it, this is not too risky.

Step 3: Create a level of abstraction between Drupal and Nuxeo
==============================================================

Before setting up a true mock object for interaction with Nuxeo, I first had to set up a level of abstraction, in effect a sort of switch, between Drupal and Nuxeo. Later on I would plug in a mock object.

The [CMIS](https://drupal.org/project/cmis) module is not using automated testing, and does not seem to allow for any form of mocking or simulation, from what I can tell (a search of the strings 'mock', 'simulate', or 'simulation' came up empty for that project's code).

So now I had to decide between these two approaches:

 * provide a patch for CMIS providing mock object functionality.
 * provide a level of abstraction between the custom code and CMIS itself.

Because there is no real standard way (yet) to provide mock object functionality in Drupal modules, I have been using my own solution for a few projects: the [Mockable](https://drupal.org/project/mockable) module. Although I have released a beta version, the module is not widely used and I would rather wait for this or some other solution to be more accepted before submitting patches for third-party modules. I therefore decided to use Mockable between my own module and CMIS.

The Mockable module is not meant to be active on production sites. Here is how I used it:

First, I downloaded Mockable and activate the mockable module (but not the other modules in the Mockable project) on the local development site.
 
Then, I identified the lines of code in my custom module which interacted with an external system (in this case the [CMIS](https://drupal.org/project/cmis) module). Here is one example:

    ...
    $object = cmisapi_getProperties('default',$document_id);
    ...

`cmisapi_getProperties()` is defined in CMIS and I did not want to modify that module, so I am going to mock it instead.

I started by installing [Devel](https://drupal.org/project/devel), and calling my custom code from the devel/php page with different sets of data on my Nuxeo staging environment. Adding a var dump or `dpm()` call helped me figure out the structure of the response from cmisapi_getProperties() in different circumstances:

    ...
    $object = cmisapi_getProperties('default',$document_id);
    // this should be removed after testing. dpm() is defined in the devel
    // module.
    dpm($object);
    ...

Once I had a good idea of how this function works, I defined a new set of functions instead of calling cmisapi_getProperties() directly:

    ...
    $object = cmis_ms_get_properties('default',$document_id);
    ...
    
    /**
     * Mockable version of CMIS's cmisapi_getProperties().
     */
    function cmis_ms_get_properties($type, $document_id) {
      if (module_exists('mockable')) {
        // if the Mockable function is active, as it might be on testing
        // and dev environments (not on prod), then call cmisapi_getProperties()
        // or cmisapi_getProperties_mock() (if it exists) depending on whether
        // mocking is turned on or not.
        $return = mockable('cmisapi_getProperties', $address, $document_id);
      }
      else {
        $return = cmisapi_getProperties($address, $document_id);
      }
      return $return;
    }

Step 4: Create mock objects to simulate the external system
============================================================

Now that my abstraction layer was in place, all I had to do was define some functions and objects to replace, in my developement and continuous environments, those used in production.

    /**
     * Mock version of CMIS's cmisapi_getProperties(), which will be called
     * instead of cmisapi_getProperties() if the Mockable version is installed
     * and mocking is turned on (using drush mockable-set).
     */
    function cmis_ms_get_properties_mockable_mock($type, $document_id) {
      $return = new stdClass;
      ...
    
      // Do whatever you want here to best simulate all possible responses of
      // the real cmisapi_getProperties()
    
      return $return;
    }

`cmisapi_getProperties()` was not the only function which interacted with the third-party system. `new SoapClient($address, $options)` and other such calls were scattered across my code. I had to figure out how each of these worked and
mock them appropriately.

Your mock objects or mock functions can be as simple or complex as you need them to be. In my case I am using variables to switch between different simulated behaviours. For example, I can easily simulate a timeout or 500 error on my remote system.

Step 5: Reproduce a problem
===========================

Now that my mock function is in place, I can turn on mocking. With the Mockable module, this can be done with a GUI or with Drush:

    drush mockable-set

Starting now, I need to understand and reproduce exactly, in my mock object, how each error occurs.

In the case of taxonomy import problems, I can set `cmis_ms_get_properties_mockable_mock()` to always return two categories, and confirm that they don't get imported into Drupal.

Step 6: Write a failing test
============================

Reproducing the problem manually with a mock object is a step in the right direction, but we need to make sure that once it's fixed, it stays fixed. To do that I added the following .test file to my custom module (and linked to it in my .info file).

    /**
     * The test case
     */
    class mymoduleTestCase extends DrupalWebTestCase {
      /**
       * Info for this test case.
       */
      public static function getInfo() {
        return array(
          'name' => t('mymodule: basic test'),
          'description' => t('describe test.'),
          'group' => 'mymodule',
        );
      }
    
      /*
       * Enable your module
       */
      public function setUp() {
        // set up a new site with default core modules, mymodule, and
        // dependencies.
        parent::setUp('mymodule', 'mockable');
      }
    
      /*
       * Test case for mymodule.
       */
      public function testModule() {
        // start using mock objects
        mockable_set();
      
        // sync with our mock version of Nuxeo, in which documents all have
        // two categories. Note that before adding this function to a test,
        // I had to modify it to use mockable functions and objects instead
        // of always interacting with external servers. Because we called
        // mockable_set(), above, if we have correctly defined mock objects,
        // the external server should not be hit at this point. A good way
        // of making sure is to deactivate internet access during the local
        // test.
        mymodule_sync_nuxeo();
      
        $node = node_load(1);
      
        $taxonomy_count = count($node->field_tags[LANGUAGE_NONE]);
        $this->assertTrue($taxonomy_count == 2, format_string('We were expecting 2 taxonomy terms and we have obtained @count', array('@count' => $taxonomy_count)));
      }
    }

When I ran this test, I could confirm that the test failed because even though my mock object was defining two categories, only the first ended up as a taxonomy term on my node.

Step 7: Fix the test
====================

Now that I had a failing test, my job was to make sure the test passed. Now the trial and error phase can really being:

 1. Try something in code (note: both your test and your logic are "code").
 2. Run the test.
 3. If the test still fails, make sure your test's logic makes sense and go back to step 1.
 4. Do a manual test. If it fails, go back to step 1.
 5. If the test passes, do a manual test, commit your code and push to master.

Continuous integration
======================

To avoid this test being broken by another change in the future, you can set up a Continous integration server ([Jenkins](http://jenkins-ci.org), for example), and set it up so that it runs your test, and indeed all tests for your project, on each commit:

    drush test-run mymodule

Conclusion: what do we mean by "fixed"?
=======================================

Only once all of this is done, can we be confident to show our fix to the client, and mark it as fixed. A bug should be marked as fixed, or a new feature marked as done, when:

 * A test exists.
 * Mock objects are used to define external system behaviour.
 * The test passes.
 * Ideally, the test is checked with every new commit to avoid regressions.

<!-- lang: fr -->

J'ai récemment hérité d'un projet Drupal qui importait périodiquement du contenu d'un serveur [Nuxeo](https://www.nuxeo.com/en), en le synchronisant avec des nœuds Drupal, donc en créant, en mettant à jour et en supprimant des nœuds au besoin. Le contenu Nuxeo n'était en aucun cas modifié par Drupal.

Le serveur Nuxeo était mis en place par un fournisseur tiers avec qui je n'avais aucun contact.

Le site n'utilisait ni objets simulés (mock objects) ni tests automatisés. Un module Drupal sur mesure était utilisé, qui tirait parti du module [CMIS](https://drupal.org/project/cmis).

Une série de problèmes survenaient avec cette configuration, notamment :

 * Les catégories Nuxeo étaient censées correspondre à des termes de taxonomie Drupal, mais si une catégorie était supprimée de Nuxeo, le terme de taxonomie correspondant n'était pas retiré du nœud dans Drupal
 * Si plus d'une catégorie était ajoutée à un contenu Nuxeo, seule la première était importée dans Drupal
 * Le site utilisait ce qui semblait être une [implémentation sur mesure](http://stackoverflow.com/questions/19684281) de l'API de Nuxeo, il était donc difficile d'obtenir de l'aide de la communauté. L'implémentation sur mesure renvoie des identifiants de contenu Nuxeo pour certains contenus et des identifiants de révision Nuxeo pour d'autres. Après quelques tests, je n'ai pas réussi à comprendre dans quelles circonstances les uns ou les autres étaient utilisés.
 * L'horloge du serveur Nuxeo retardait de quelques minutes, et le module sur mesure comparait des horodatages plutôt que des numéros de révision. Par conséquent, si un contenu Nuxeo était modifié moins de cinq minutes après sa modification précédente, la synchronisation ne se faisait pas correctement.

Ces problèmes avaient un symptôme commun du point de vue du client : « la synchronisation ne se fait pas correctement ». Ils causaient aussi une émotion commune : la frustration.

Pour implémenter un correctif robuste, les essais et erreurs ne suffisaient pas. Voici les étapes que j'ai suivies pour reproduire les problèmes, implémenter des tests, et finalement les corriger.

Étape 1 : avoir un environnement de préproduction sur le système distant
=======================================================

M'assurer d'avoir accès à un dossier nuxeo de « préproduction » m'a permis de faire des tests sans perturber les données de production; je pouvais aussi contrôler le nombre d'éléments de contenu, ce qui rendait les tests d'autant plus rapides. C'était une mesure provisoire pratique en attendant de pouvoir mettre en place des objets simulés et des tests internes.

Étape 2 : avoir un environnement de développement local du site
================================================

Cela va peut-être sans dire, mais vous devriez bien sûr avoir un environnement local avant de tenter de modifier Drupal. Nous utilisons git pour le contrôle de version, et j'ai simplement pris une copie de la base de données de production pour mon site de développement local. Comme Drupal ne fait que lire les données de Nuxeo, sans les modifier, ce n'est pas trop risqué.

Étape 3 : créer un niveau d'abstraction entre Drupal et Nuxeo
==============================================================

Avant de mettre en place un véritable objet simulé pour l'interaction avec Nuxeo, j'ai d'abord dû mettre en place un niveau d'abstraction, en fait une sorte d'interrupteur, entre Drupal et Nuxeo. Plus tard, j'y brancherais un objet simulé.

Le module [CMIS](https://drupal.org/project/cmis) n'utilise pas de tests automatisés, et ne semble permettre aucune forme de simulation, d'après ce que je peux voir (une recherche des chaînes « mock », « simulate » ou « simulation » n'a rien donné dans le code de ce projet).

Je devais donc choisir entre ces deux approches :

 * fournir un correctif pour CMIS offrant la fonctionnalité d'objets simulés.
 * fournir un niveau d'abstraction entre le code sur mesure et CMIS lui-même.

Comme il n'y a pas (encore) de façon vraiment standard d'offrir des objets simulés dans les modules Drupal, j'utilise ma propre solution pour quelques projets : le module [Mockable](https://drupal.org/project/mockable). Bien que j'en aie publié une version bêta, le module n'est pas largement utilisé, et je préfère attendre que cette solution ou une autre soit mieux acceptée avant de soumettre des correctifs pour des modules tiers. J'ai donc décidé d'utiliser Mockable entre mon propre module et CMIS.

Le module Mockable n'est pas destiné à être actif sur les sites de production. Voici comment je l'ai utilisé :

D'abord, j'ai téléchargé Mockable et activé le module mockable (mais pas les autres modules du projet Mockable) sur le site de développement local.
 
Ensuite, j'ai repéré les lignes de code de mon module sur mesure qui interagissaient avec un système externe (dans ce cas, le module [CMIS](https://drupal.org/project/cmis)). Voici un exemple :

    ...
    $object = cmisapi_getProperties('default',$document_id);
    ...

`cmisapi_getProperties()` est définie dans CMIS et je ne voulais pas modifier ce module, je vais donc plutôt la simuler.

J'ai commencé par installer [Devel](https://drupal.org/project/devel), et par appeler mon code sur mesure à partir de la page devel/php avec différents jeux de données de mon environnement de préproduction Nuxeo. Ajouter un var dump ou un appel à `dpm()` m'a aidé à comprendre la structure de la réponse de cmisapi_getProperties() dans différentes circonstances :

    ...
    $object = cmisapi_getProperties('default',$document_id);
    // this should be removed after testing. dpm() is defined in the devel
    // module.
    dpm($object);
    ...

Une fois que j'ai bien compris comment cette fonction marche, j'ai défini un nouvel ensemble de fonctions au lieu d'appeler cmisapi_getProperties() directement :

    ...
    $object = cmis_ms_get_properties('default',$document_id);
    ...
    
    /**
     * Mockable version of CMIS's cmisapi_getProperties().
     */
    function cmis_ms_get_properties($type, $document_id) {
      if (module_exists('mockable')) {
        // if the Mockable function is active, as it might be on testing
        // and dev environments (not on prod), then call cmisapi_getProperties()
        // or cmisapi_getProperties_mock() (if it exists) depending on whether
        // mocking is turned on or not.
        $return = mockable('cmisapi_getProperties', $address, $document_id);
      }
      else {
        $return = cmisapi_getProperties($address, $document_id);
      }
      return $return;
    }

Étape 4 : créer des objets simulés pour simuler le système externe
============================================================

Maintenant que ma couche d'abstraction était en place, il me suffisait de définir des fonctions et des objets pour remplacer, dans mes environnements de développement et d'intégration continue, ceux utilisés en production.

    /**
     * Mock version of CMIS's cmisapi_getProperties(), which will be called
     * instead of cmisapi_getProperties() if the Mockable version is installed
     * and mocking is turned on (using drush mockable-set).
     */
    function cmis_ms_get_properties_mockable_mock($type, $document_id) {
      $return = new stdClass;
      ...
    
      // Do whatever you want here to best simulate all possible responses of
      // the real cmisapi_getProperties()
    
      return $return;
    }

`cmisapi_getProperties()` n'était pas la seule fonction qui interagissait avec le système tiers. `new SoapClient($address, $options)` et d'autres appels semblables étaient dispersés dans mon code. J'ai dû comprendre comment chacun d'eux fonctionnait et
les simuler de façon appropriée.

Vos objets ou fonctions simulés peuvent être aussi simples ou complexes que nécessaire. Dans mon cas, j'utilise des variables pour passer d'un comportement simulé à un autre. Par exemple, je peux facilement simuler un délai dépassé ou une erreur 500 sur mon système distant.

Étape 5 : reproduire un problème
===========================

Maintenant que ma fonction simulée est en place, je peux activer la simulation. Avec le module Mockable, cela peut se faire avec une interface graphique ou avec Drush :

    drush mockable-set

À partir de maintenant, je dois comprendre et reproduire exactement, dans mon objet simulé, comment chaque erreur se produit.

Dans le cas des problèmes d'importation de taxonomie, je peux faire en sorte que `cmis_ms_get_properties_mockable_mock()` renvoie toujours deux catégories, et confirmer qu'elles ne sont pas importées dans Drupal.

Étape 6 : écrire un test qui échoue
============================

Reproduire le problème manuellement avec un objet simulé est un pas dans la bonne direction, mais nous devons nous assurer qu'une fois corrigé, il le reste. Pour ce faire, j'ai ajouté le fichier .test suivant à mon module sur mesure (et je l'ai référencé dans mon fichier .info).

    /**
     * The test case
     */
    class mymoduleTestCase extends DrupalWebTestCase {
      /**
       * Info for this test case.
       */
      public static function getInfo() {
        return array(
          'name' => t('mymodule: basic test'),
          'description' => t('describe test.'),
          'group' => 'mymodule',
        );
      }
    
      /*
       * Enable your module
       */
      public function setUp() {
        // set up a new site with default core modules, mymodule, and
        // dependencies.
        parent::setUp('mymodule', 'mockable');
      }
    
      /*
       * Test case for mymodule.
       */
      public function testModule() {
        // start using mock objects
        mockable_set();
      
        // sync with our mock version of Nuxeo, in which documents all have
        // two categories. Note that before adding this function to a test,
        // I had to modify it to use mockable functions and objects instead
        // of always interacting with external servers. Because we called
        // mockable_set(), above, if we have correctly defined mock objects,
        // the external server should not be hit at this point. A good way
        // of making sure is to deactivate internet access during the local
        // test.
        mymodule_sync_nuxeo();
      
        $node = node_load(1);
      
        $taxonomy_count = count($node->field_tags[LANGUAGE_NONE]);
        $this->assertTrue($taxonomy_count == 2, format_string('We were expecting 2 taxonomy terms and we have obtained @count', array('@count' => $taxonomy_count)));
      }
    }

Lorsque j'ai exécuté ce test, j'ai pu confirmer qu'il échouait parce que, même si mon objet simulé définissait deux catégories, seule la première se retrouvait comme terme de taxonomie sur mon nœud.

Étape 7 : corriger le test
====================

Maintenant que j'avais un test qui échouait, ma tâche était de m'assurer qu'il réussisse. La phase d'essais et erreurs peut alors vraiment commencer :

 1. Essayez quelque chose dans le code (remarque : votre test et votre logique sont tous deux du « code »).
 2. Exécutez le test.
 3. Si le test échoue encore, assurez-vous que la logique de votre test a du sens et retournez à l'étape 1.
 4. Faites un test manuel. S'il échoue, retournez à l'étape 1.
 5. Si le test réussit, faites un test manuel, un commit de votre code et poussez vers master.

Intégration continue
======================

Pour éviter que ce test soit brisé par un autre changement à l'avenir, vous pouvez mettre en place un serveur d'intégration continue ([Jenkins](http://jenkins-ci.org), par exemple), et le configurer pour qu'il exécute votre test, et en fait tous les tests de votre projet, à chaque commit :

    drush test-run mymodule

Conclusion : que voulons-nous dire par « corrigé »?
=======================================

Ce n'est qu'une fois tout cela fait que nous pouvons montrer notre correctif au client avec confiance, et le marquer comme corrigé. Un bogue devrait être marqué comme corrigé, ou une nouvelle fonctionnalité comme terminée, lorsque :

 * Un test existe.
 * Des objets simulés sont utilisés pour définir le comportement des systèmes externes.
 * Le test réussit.
 * Idéalement, le test est vérifié à chaque nouveau commit pour éviter les régressions.
