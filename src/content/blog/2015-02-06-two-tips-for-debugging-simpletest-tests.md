---
title: Two tips for debugging Simpletest tests
translated_title: "Deux conseils pour déboguer des tests Simpletest"
id: 88
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1423234378
tags:
  - blog
  - planet
permalink: /blog/88/two-tips-debugging-simpletest-tests/
redirect_from:
  - /blog/88/
  - /node/88/
---

<!-- lang: en -->

I have been using Simpletest on Drupal 7 for several years, and, used well, it can greatly enhance the quality of your code. I like to practice [test-driven development](http://en.wikipedia.org/wiki/Test-driven_development): writing a failing test first, then run it multiple times, each time tweaking the code, until the test passes.

Simpletest works by spawning a completely new Drupal site (ignoring your current database), running tests, and destroying the database. Sometimes, a test will fail and you're not quite sure why. Here are two tips to help you debug why your tests are failing:

Tip #1: debug()
------

The Drupal [`debug()` function](https://api.drupal.org/api/drupal/includes!common.inc/function/debug/7) can be placed _anywhere in your test or your source code_, and the result will appear on the test  results page in the GUI.

For example, if when you are playing around with the dev version of your site, things work fine, but in the test, a specific node contains invalid data, you can add this line anywhere in your test or source code which is being called during your test:

    ...
    debug($node);
    ...

This will provide formatted output of your `$node` variable, alongside your test results.

Tip #2: die()
------

Sometimes the temporary test environment's behaviour seems to make no sense. And it can be frustrating to not be able to simply log into it and play around with it, because it is destroyed after the test is over.

To understand this technique, here is quick primer on how Simpletest works:

 * In Drupal 7, running a test requires a host site and database. This is basically an installed Drupal site with Simpletest enabled, and your module somewhere in the `modules` directory (the module you are testing does not have to be enabled).
 * When you run a test, Simpletest creates a brand-new installation of Drupal using a special prefix `simpletest123456` where `123456` is a random number. This allows Simpletest to have an isolated environment where to run tests, but on the same database and with the same credentials as the host.
 * When your test does something, like call a function, or load a page with, for example, `$this->drupalGet('user')`, the host environment is ignored and temporary environment (which uses the prefixed database tables) is used. In the previous example, the test loads the "user" page using a real HTTP calls. Simpletest knows to use the temporary environment because the call is made using a specially-crafted user agent.
 * When the test is over, all tables with the prefix `simpletest123456` are destroyed.

If you have ever tried to run a test on a host environment which already contains a prefix, you will understand why you can get "table name too long" errors in certain cases: Simpletest is trying to add a prefix to another prefix. That's one reason to avoid prefixes when you can, but I digress.

Now you can try this: somewhere in your test code, add `die()`, this will kill Simpletest, leaving the temporary database intact.

Here is an example: a colleague recently was testing a feature which exported a view. In the dev environment, the view was available to users with the role `manager`, as was expected. However when the test logged in as a `manager` user and attempted to access the view, the result was an "Access denied" page.

Because we couldn't easily figure it out, I suggested adding `die()` to play around in the environment:

    ...
    $this->drupalLogin($manager);
    $this->drupalGet('inventory');
    die();
    $this->assertNoText('denied', 'A manager accessing the inventory page does not see "access denied"');
    ...

Now, when the test was run, we could:

 * wait for it to crash,
 * then examine our database to figure out which prefix the test was using,
 * change the database prefix in `sites/default/settings.php` from `''` to (for example) `'simpletest73845'`.
 * run `drush uli` to get a one-time login.

Now, it was easier to debug the source of the problem by visiting the views configuration for `inventory`: it turns out that features exports views with access by role using the role ID, not the role name (the role ID can be different for each environment). Simply changing the access method for the view from "by role" to "by permission" made the test pass, and prevented a potential security flaw in the code.

(Another reason to avoid "by role" access in views is that User 1 often does not have the role required, and it is often disconcerting to be user 1 and have "access denied" to a view.)

So in conclusion, Simpletest is great when it works as expected and when you understand what it does, but when you don't, it is always good to know a few techniques for further investigation.

<!-- lang: fr -->

J'utilise Simpletest sur Drupal 7 depuis plusieurs années et, bien utilisé, il peut grandement améliorer la qualité de votre code. J'aime pratiquer le [développement piloté par les tests](http://en.wikipedia.org/wiki/Test-driven_development) : écrire d'abord un test qui échoue, puis l'exécuter plusieurs fois, en ajustant chaque fois le code, jusqu'à ce que le test réussisse.

Simpletest fonctionne en créant un site Drupal entièrement nouveau (sans tenir compte de votre base de données actuelle), en exécutant des tests, puis en détruisant la base de données. Parfois, un test échoue et on ne sait pas trop pourquoi. Voici deux conseils pour vous aider à comprendre pourquoi vos tests échouent :

Conseil no 1 : debug()
------

La [fonction `debug()`](https://api.drupal.org/api/drupal/includes!common.inc/function/debug/7) de Drupal peut être placée _n'importe où dans votre test ou votre code source_, et le résultat apparaîtra sur la page des résultats de test dans l'interface graphique.

Par exemple, si tout fonctionne bien lorsque vous essayez la version de développement de votre site, mais que dans le test, un nœud précis contient des données invalides, vous pouvez ajouter cette ligne n'importe où dans votre test ou dans le code source appelé pendant votre test :

    ...
    debug($node);
    ...

Cela affichera le contenu mis en forme de votre variable `$node`, avec vos résultats de test.

Conseil no 2 : die()
------

Parfois, le comportement de l'environnement de test temporaire semble n'avoir aucun sens. Et il peut être frustrant de ne pas pouvoir simplement s'y connecter pour l'explorer, parce qu'il est détruit une fois le test terminé.

Pour comprendre cette technique, voici un bref aperçu du fonctionnement de Simpletest :

 * Dans Drupal 7, l'exécution d'un test exige un site et une base de données hôtes. Il s'agit essentiellement d'un site Drupal installé, avec Simpletest activé et votre module quelque part dans le répertoire `modules` (le module que vous testez n'a pas à être activé).
 * Lorsque vous exécutez un test, Simpletest crée une toute nouvelle installation de Drupal avec un préfixe spécial `simpletest123456`, où `123456` est un nombre aléatoire. Cela permet à Simpletest d'avoir un environnement isolé où exécuter les tests, mais sur la même base de données et avec les mêmes identifiants que l'hôte.
 * Lorsque votre test fait quelque chose, comme appeler une fonction ou charger une page avec, par exemple, `$this->drupalGet('user')`, l'environnement hôte est ignoré et l'environnement temporaire (qui utilise les tables de base de données préfixées) est utilisé. Dans l'exemple précédent, le test charge la page « user » au moyen d'un véritable appel HTTP. Simpletest sait qu'il doit utiliser l'environnement temporaire parce que l'appel est fait avec un agent utilisateur spécialement conçu.
 * Lorsque le test est terminé, toutes les tables ayant le préfixe `simpletest123456` sont détruites.

Si vous avez déjà essayé d'exécuter un test dans un environnement hôte qui contient déjà un préfixe, vous comprendrez pourquoi vous pouvez obtenir des erreurs « table name too long » dans certains cas : Simpletest essaie d'ajouter un préfixe à un autre préfixe. C'est une raison d'éviter les préfixes lorsque c'est possible, mais je m'écarte du sujet.

Vous pouvez maintenant essayer ceci : quelque part dans votre code de test, ajoutez `die()`; cela arrêtera Simpletest en laissant intacte la base de données temporaire.

Voici un exemple : un collègue testait récemment une feature qui exportait une vue. Dans l'environnement de développement, la vue était accessible aux utilisateurs ayant le rôle `manager`, comme prévu. Cependant, lorsque le test se connectait comme utilisateur `manager` et tentait d'accéder à la vue, le résultat était une page « Access denied ».

Comme nous n'arrivions pas facilement à comprendre pourquoi, j'ai suggéré d'ajouter `die()` pour explorer l'environnement :

    ...
    $this->drupalLogin($manager);
    $this->drupalGet('inventory');
    die();
    $this->assertNoText('denied', 'A manager accessing the inventory page does not see "access denied"');
    ...

Maintenant, lorsque le test était exécuté, nous pouvions :

 * attendre qu'il plante,
 * puis examiner notre base de données pour trouver quel préfixe le test utilisait,
 * changer le préfixe de la base de données dans `sites/default/settings.php` de `''` à (par exemple) `'simpletest73845'`.
 * exécuter `drush uli` pour obtenir une connexion à usage unique.

Il était alors plus facile de trouver la source du problème en visitant la configuration de la vue `inventory` : il s'avère que features exporte les vues dont l'accès est « par rôle » en utilisant l'identifiant du rôle, et non son nom (l'identifiant du rôle peut différer d'un environnement à l'autre). Le simple fait de changer la méthode d'accès de la vue de « par rôle » à « par permission » a fait réussir le test, et prévenu une faille de sécurité potentielle dans le code.

(Une autre raison d'éviter l'accès « par rôle » dans les vues est que l'utilisateur 1 n'a souvent pas le rôle requis, et qu'il est souvent déconcertant d'être l'utilisateur 1 et de se voir refuser l'accès à une vue.)

En conclusion, Simpletest est formidable lorsqu'il fonctionne comme prévu et que vous comprenez ce qu'il fait, mais dans le cas contraire, il est toujours bon de connaître quelques techniques pour pousser l'enquête plus loin.
