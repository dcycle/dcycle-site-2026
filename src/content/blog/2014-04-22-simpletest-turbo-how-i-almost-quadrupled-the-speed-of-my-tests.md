---
title: 'Simpletest Turbo: how I almost quadrupled the speed of my tests'
translated_title: "Simpletest Turbo : comment j'ai presque quadruplé la vitesse de mes tests"
id: 58
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1398194111
tags:
  - blog
  - planet
permalink: /blog/58/simpletest-turbo-how-i-almost-quadrupled-speed-my-tests/
redirect_from:
  - /blog/58/
  - /node/58/
---

<!-- lang: en -->

My development team is using a [site deployment module](/en/blog/44/what-site-deployment-module/) which, when enabled, deploys our entire website (with translations, views, content types, the default theme, etc.).

We defined about 30 tests (and counting) which are linked to Agile user stories and confirm that the site is doing what it's supposed to do. These tests are defined in Drupal's own Simpletest framework, and works as follows: for every test, our site deployment module is enabled on a new database ([the database is never cloned](/en/blog/48/do-not-clone-database/)), which can take about two minutes; the test is run, and then the temporary database is destroyed.

This created the following problem: because we were deploying our site 30 times during our test run, a single test run was taking over 90 minutes. Furthermore, we are halfway into the project, and we anticipate doubling, perhaps tripling our test coverage, which would mean our tests would take over four hours to run.

Now, we have a Jenkins server which performs all the tests every time a change is detected in Git, but even so, when several people are pushing to the git repo, test results which are 90 minutes old tend to be harder to debug, and developers tend to ignore, subvert and resent the whole testing process.

We could combine tests so the site would be deployed less often during the testing process, but this causes another problem: tests which are hundreds of lines long, and which validate unrelated functionality, are harder to debug than short tests, so it is not a satisfactory solution.

When we look at what is taking so long, we notice that a majority of the processing power goes to install (deploy) our testing environment _for each test_, which is then destroyed after a very short test.

Enter [Simpletest Turbo](https://drupal.org/project/simpletest_turbo), which provides very simple code to _cache_ your database once the setUp() function is run, so the next test can simply reuse the same database starting point rather than recreate everything from scratch.

<img src="/assets/img/2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests/screen_shot_2014-04-22_at_3.13.55_pm.png" />

Although Simpletest Turbo is in early stages of development, I have used it to almost _quadruple the speed of my tests_, as you can see from this Jenkins trend chart:

<img src="/assets/img/2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests/screen_shot_2014-04-22_at_3.14.08_pm.png" />

I know: my tests are failing more than I would like them to, but now I'm getting feedback every 25 minutes instead of every 95 minutes, so failures are easier to pinpoint and fix.

Furthermore, fairly little time is spent deploying the site: this is done once, and the following tests use a cached deployment, so we are not merely speeding up our tests (as we would if we were adding hardware): we are streamlining duplicate effort. It thus becomes relatively cheap to add new independent tests, because they are using a cached site setup.

<!-- lang: fr -->

Mon équipe de développement utilise un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) qui, lorsqu'il est activé, déploie tout notre site web (avec les traductions, les vues, les types de contenu, le thème par défaut, etc.).

Nous avons défini une trentaine de tests (et ce n'est pas fini) qui sont liés à des récits utilisateurs Agile et confirment que le site fait ce qu'il est censé faire. Ces tests sont définis dans le cadre Simpletest de Drupal, et fonctionnent ainsi : pour chaque test, notre module de déploiement de site est activé sur une nouvelle base de données ([la base de données n'est jamais clonée](/fr/blogue/48/do-not-clone-database/)), ce qui peut prendre environ deux minutes; le test est exécuté, puis la base de données temporaire est détruite.

Cela a créé le problème suivant : comme nous déployions notre site 30 fois pendant l'exécution de nos tests, une seule exécution prenait plus de 90 minutes. De plus, nous sommes à mi-chemin du projet, et nous prévoyons doubler, peut-être tripler notre couverture de tests, ce qui signifierait que nos tests prendraient plus de quatre heures à s'exécuter.

Nous avons bien un serveur Jenkins qui effectue tous les tests chaque fois qu'un changement est détecté dans Git, mais même ainsi, lorsque plusieurs personnes poussent vers le dépôt git, des résultats de test vieux de 90 minutes sont plus difficiles à déboguer, et les développeurs ont tendance à ignorer, à contourner et à prendre en grippe tout le processus de test.

Nous pourrions combiner des tests pour que le site soit déployé moins souvent pendant le processus, mais cela cause un autre problème : des tests de plusieurs centaines de lignes, qui valident des fonctionnalités sans lien entre elles, sont plus difficiles à déboguer que des tests courts; ce n'est donc pas une solution satisfaisante.

Lorsque nous regardons ce qui prend tant de temps, nous remarquons que la majorité de la puissance de traitement sert à installer (déployer) notre environnement de test _pour chaque test_, environnement qui est ensuite détruit après un test très court.

C'est ici qu'intervient [Simpletest Turbo](https://drupal.org/project/simpletest_turbo), qui fournit du code très simple pour _mettre en cache_ votre base de données une fois la fonction setUp() exécutée, de sorte que le test suivant puisse simplement réutiliser le même point de départ plutôt que de tout recréer à partir de zéro.

<img src="/assets/img/2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests/screen_shot_2014-04-22_at_3.13.55_pm.png" />

Bien que Simpletest Turbo en soit aux premiers stades de son développement, je l'ai utilisé pour presque _quadrupler la vitesse de mes tests_, comme vous pouvez le voir dans ce graphique de tendance de Jenkins :

<img src="/assets/img/2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests/screen_shot_2014-04-22_at_3.14.08_pm.png" />

Je sais : mes tests échouent plus que je le voudrais, mais j'obtiens maintenant une rétroaction toutes les 25 minutes au lieu de toutes les 95 minutes; les échecs sont donc plus faciles à cerner et à corriger.

De plus, assez peu de temps est consacré au déploiement du site : il se fait une fois, et les tests suivants utilisent un déploiement en cache. Nous ne faisons donc pas qu'accélérer nos tests (comme si nous ajoutions du matériel) : nous éliminons du travail en double. Il devient ainsi relativement peu coûteux d'ajouter de nouveaux tests indépendants, parce qu'ils utilisent une installation du site en cache.
