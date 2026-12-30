---
title: Eight tips to remember on your path to automated testing
translated_title: "Huit conseils à retenir sur la voie des tests automatisés"
id: 52
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1393430169
tags:
  - blog
  - planet
permalink: /blog/52/eight-tips-remember-your-path-automated-testing/
redirect_from:
  - /blog/52/
  - /node/52/
---

<!-- lang: en -->

Many Drupal projects now under maintenance suffer from technical debt: a lot of the functionality is in the database and outside of git, and the code lacks automated testing. Furthermore, the functionality is often brittle: a change to one feature breaks something seemingly unrelated.

As our community and our industry mature, teams are increasingly interested in automated testing. Having worked on several Drupal projects with and without automated testing, I've come to the conclusion that any line of code which is not subject to automated testing _is legacy code_; and I agree with Michael Feathers who stated in his book _[Working Effectively with Legacy Code](http://www.amazon.com/gp/product/0131177052/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0131177052&linkCode=as2&tag=dcycle-20)_[1] that a site with zero automated tests is a legacy site from the moment you deliver it.

But the road to automatic testing for Drupal is, as I've learned the hard way, strewn with obstacles, and first-time implementations of automated testing tend to fail. Here are a few tips to keep in mind if your team is willing to implement automated testing.

Tip #1: Use a continuous integration server
-------------------------------------------

Tests are only useful if someone actually runs them. If you don't automate running the test suite on each push to your git repo, _no one will run your tests, however good their intentions are_.

The absolute first thing you need to do is set up a continuous integration (CI) server which runs a script every time your git repo changes. To make this easier I've set up a [project on GitHub](https://github.com/alberto56/vagrant-jenkins) which uses Vagrant and Puppet to set up a quick Jenkins server tailored for use with Drupal.

Even before starting to write tests, make sure your continuous integration job actually runs on your master branch. When your project passes tests (which is easy at first because you won't have tests), your project will be marked as stable.

Notice that I mentioned the master branch: although git has advanced branching features, the only branch you should track in your CI server is your stable branch (often `master`, although for projects with more than one stable release, like Drupal itself, you may have two or three stable branches).

It is important at this point to get the team (including the client) used to seeing the continuous integration dashboard, ideally by having a monitor in a visible place ([this team](http://www.youtube.com/watch?v=3T5fEV5YHYo) even plugged Jenkins into a stop light, which really grabs attention in case of a failure). If your code is flagged as failed by your CI server, you want it to be known as soon as possible, and you want the entire team to have responsibility for fixing it immediately. Your main enemy here is failure fatigue: *if your master branch is broken, and no one is working at fixing it, you will get used to seeing failures and you will fail at implementing automated testing*.

Eventually, you will want to add value to your continuous integration job by running [Code Review](https://drupal.org/project/coder) tests, and other code analysis tools like [Pdepend](http://pdepend.org). With these kinds of tools, you can get a historical perspective on metrics like adherance to [Drupal coding standards](https://drupal.org/coding-standards), the number of lines of code per function, code abstraction, and the like. I even like to have my Jenkins job take a screenshot of my site on every push (using [PhantomJS](http://phantomjs.org)), and comparing the latest screenshot to the previous one [ImageMagick](http://www.imagemagick.org)'s `compare` utility.

Basically, any testing and analysis you can do on the command line should be done within your continuous integration job.

If done right, and if you have high confidence in your test suite, you can eventually use your CI server to [deploy continuously](/en/blog/46/continuous-deployment-drupal-style/) to preproduction, but let's not get ahead of ourselves.

Tip #2: Test your code, not the database
----------------------------------------

Most Drupal developers I've talked to create their local development environment by bringing their git repo up to date, and cloning the production database.

They also tend to clone the production or preproduction database back to Jenkins in their continuous integration.

For me, this is the wrong approach, as I've [documented in this blog post](/en/blog/48/do-not-clone-database/).

Basically, any tests you write should reside in your git repo and be limited to testing what's in the git repo. If you try to test the production database, here is a typical scenario:

 * Someone will do something to your database which will break a test.

 * Your Jenkins job will clone the database, run the test, and fail.

 * Another person will make another change to the database, and your test will now pass.

You will now see a history of failures which will indicate problems outside of your code. These will be very hard to reproduce and fix.

Keep in mind that the tests you write should depend on a _known good starting point_: you should be able to consistently reproduce an environment leading to a success or a failure. Drupal's Simpletests completely ignore the current host database and create a new database from scratch just for testing, then destroy that database.

How to do this? First, I always use a [site deployment module](/en/blog/44/what-site-deployment-module/) whose job it is to populate the database with everything that makes your site unique: enabling the site deployment module should enable all modules used by your site, and, using [Features](http://drupal.org/project/features) and related modules, deploy all views, content types, and the like, set all variables and set the default theme. The site deployment module can then be used by new developers on your team who need a development environment, and also by the CI server, _all without cloning the database_. If you need dummy content for development, you can use [Devel](https://drupal.org/project/devel)'s `devel_generate` utility, along with [this trick](https://drupal.org/node/1748302) to make your generated content more realistic.

When a bug is reported on your production site, you should reproduce it consistently in your dummy content, and then run your test against the simulation, not the real data. An example of this is the use of Wysiwyg: often, `lorem ipsum` works fine, but once the client starts copy-pasting from Word, all kinds of problems arise. Simulated word-generated markup is the kind of thing your test should set up, and then test against.

If you are involved in a highly-critical project, you might eventually want to run certain tests on a clone of your production database, but this, in my opinion, should not be attempted until you have proper test coverage and metrics for your code itself. If you do test a clone of your production database and a bug is found, reproduce the bug in a simulation, add a test to confirm the bug, and fix your code. Fixing your code to deal with a problem in production without simulating the problem first, _and testing the simulation_, just results in more legacy code.

Tip #3: Understand the effort involved
--------------------------------------

Testing is time-consuming. If your client or employer asks for it, that desire needs to come with the appropriate resources. Near the beginning of a project, you can easily double all time estimates, and the payoff will come later on.

<img src="/assets/img/2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing/pyramid2.png" />

Stakeholders cannot expect the same velocity for a project with and without automated testing: if you are implementing testing correctly, your end-of-sprint demos will contain less features. On the other hand, once you have reached your sweet spot (see chart, above), the more manageable number of bugs will mean you can continue working on features.

Tip #4: Start gradually
-----------------------

Don't try to test everything at once. If your team is called upon to "implement automated testing" on a project, you are very likely to succumb to test paralysis if you try to implement it all at once.

When working with legacy sites, or even new sites for which there is pressure to deliver fast, I have seen many teams never deliver a single test, instead delivering excuses such as "it's really simple, we don't need to test it", or "we absolutely had to deliver it this week". In reality, we tend to see "automated testing" as insurmountable and try to weasel our way of it.

To overcome this, I often start a project with a single test: find a function in your code which you can run against a unit test (no database required), and write your first test. In Drupal, you can use a Simpletest Unit test (as in [this example](/en/blog/37/basic-unit-test/)) and then run it straight from the browser.

Once you're satisfied, add this line to your CI job so the test is run on every push:

    drush test-run mytestgroup

Once that is done, it becomes easier for developers to write their own tests by adding it to the test file already present.

Tip #5: Don't overestimate how good a developer you are
-------------------------------------------------------

We all think we're good developers, and really we can't imagine anything ever going wrong with our code, I mean, _it's so elegant!_ Well, we're wrong.

I've seen really intelligent people write code which looks really elegant, but still breaks.

I've seen developers never write tests for the simple stuff because it's too simple, and never write tests for the more complex stuff because they never practiced with the simple stuff.

Even though you're positive your code is so robust it will never break, _just test it_.

Tip #6: Start with the low-hanging fruit
----------------------------------------

This is an error I made myself and which proved very painful. Consider a system with three possible use cases for the end user. Each use case uses the same underlying calls to the database, and the same underlying [pure functions](http://en.wikipedia.org/wiki/Pure_function).

Now, let's say you are using a high-level testing framework like Behat and Selenium to test the rich user interface and you write three tests, one for each use case. You think (wrongly, as we'll see) that you don't need unit tests, because whatever it is you want to test with your unit tests _is already tested by your high-level rich user interface tests_.

Don't forget, your specs also call for you to support IE8, IE9, Webkit (Safari) and Firefox. You can set up Jenkins to run the rich GUI tests via Selenium Grid on a Windows VM, and other fancy stuff.

This approach is wrong, because when you start having 5, 8, 10, 20 use cases, you will be tempted to continue just implement dozens of new, expensive rich GUI tests, and your tests will end up taking hours.

In my experience, if your entire test suite takes more than two hours to run, developers will start resenting the process and ignoring the test results, and you are back to square one.

In his book _[Succeeding with Agile](http://www.amazon.com/gp/product/0321579364/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0321579364&linkCode=as2&tag=dcycle-20)_, Mike Cohn came up with the idea of a test pyramid, as shown in the diagram below (you can learn more about the concept [in this blog post](http://martinfowler.com/bliki/TestPyramid.html)).

<img src="/assets/img/2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing/pyramid.png" />

Based on this concept, we quickly realize that:

 * Several steps are redundant among the GUI use cases.
 * The exact same underlying functionality is tested several times over.

Thinking of this from a different angle, we can start by testing our pure functions using unit tests. This will make for lightning-fast tests, and will get the team into the habit of not mixing UI functions, database functions and pure functions (for an example of what _not to do_, see Drupal's own [block_admin_display_form_submit](/en/blog/27/dont-perform-logic-your-hookformsubmit-use-api/)).

Once you have built up a suite of unit tests which actually has value, move on to the next step: tests which require the database. This requires some variation of a [site deployment module](/en/blog/44/what-site-deployment-module/) or another technique to bring the database to a known-good starting point before you run the test; it is harder to grasp and setting up a CI job for these types of tests is difficult too. However, your team will more likely be willing to work hard to overcome these obstacles because of the success they achieved with unit tests.

All of the above can be done with Drupal's core `simpletest`.

Finally, when you are satisfied with your unit test suites and your database tests, you can move outside of Drupal and on targeted tests (not all usecases, only a few to make sure your widgets work) with Behat, Mink, Selenium, Windows/IE VMs. If you start with the fancy stuff, though, or have too much of it, the risk of failure is much greater.

Tip #7: Don't underestimate developers' ability to avoid writing tests
----------------------------------------------------------------------

If you implement all the tips you've seen until now in this article, something curious will happen: no one will write any tests. Not even you.

Here's the psychology behind not writing tests:

 * You _really_ have the intention of writing tests, you just want to get your feature working first.
 * You work hard at getting your feature ready for the end-of-sprint demo.
 * You show off your feature to the team and they like it.
 * You don't write any tests.

The above will happen to you. And keep in mind, you're actually very interested in automated testing (enough to have read this article until now!). Now imagine your teammates, who are less interested in automated testing. They don't stand a chance.

These are some techniques to get people to write tests:

The first is used by the Drupal project itself and is based on peer review of patches. If you submit a patch to core and it does not contain tests, it will not make it in. This requires that all code be reviewed before making it into your git repo's stable branch. There are tools for this, like Phabricator (no longer available), but I've never successfully implemented this approach (if you have, let me know!).

The second approach is to write your tests before writing a new feature or fixing a bug. This is known as *test-driven development (TDD)* and it generally requires people to see things from a different angle. Here is a typical scenario of TDD:

 * A bug comes in for project xyz, and you are assigned to it.

 * You write a test for it. If you don't know something (no function exists yet, so you don't know what it's called; no field exists yet, so you don't know how to target it), just put something feasible. If you're dealing with the body field in your test, just use `body`. Try to test all conceivable [happy paths](http://en.wikipedia.org/wiki/Happy_path) _and_ sad paths.

 * Now switch modes: your goal is to make the test pass. This is an iterative process which entails writing code and *changing your test* as well (your test is code too, don't forget!). For example, perhaps the body field's machine name is not `body` but something like `field_body[`und`][0]`. If such is the case, change the test, as long as the spirit of the test remains.

The above techniques, and code coverage tools like [code_coverage](https://drupal.org/project/code_coverage) or the experimental [cover](https://drupal.org/sandbox/znerol/2004464), which I like, will help you write tests, but changing a team's approach can only be achieved through hard work, evangelizing, presentations, blogging, and the like.

Tip #8: Don't subvert your process
----------------------------------

When it becomes challenging to write tests, you might figure that, just this once, you'll not test something. A typical example I've seen of this, in project after project, is communication with outside systems and outside APIs. Because we're not controlling the outside system, it's hard to test it, right? True, but not impossible. If you've set aside enough time in your estimates to do things right, you will be able to implement [mock objects](http://en.wikipedia.org/wiki/Mock_object), making sure you test everything.

For example, in [this blog post](/en/blog/38/case-study-installing-mock-objects-testing-drupal-nuxeo-synchronisation/), I demonstrate how I used the [Mockable](https://drupal.org/project/mockable) module to define mock objects to test integration between Drupal and a content deployment system.

You will come across situations where implementing testing seems very hard, but however much effort I put into implementing automated testing for something, I have never regretted it.

Bonus tip: the entire team should own the tests
------------------------------------------------------

Your tests cannot be imposed by any one member of the team if they are to succeed. Instead, agree on what should be tested during your sprint planning.

For example, some developers (myself included) like to have close to zero Drupal styling errors. Others don't really see the point of using two spaces instead of a tab. Unless you agree on what defines a failure (more than 100 minor styling errors? 1000? No threshold at all?), developers will feel resentful of having to fix it.

Because in Agile, your client is part of team as well, it is a good idea to involve them in defining what you are testing, providing them with the costs and benefits of each test. Perhaps your client doesn't know what a MySQL query is, but if told that keeping the number of queries to less than 100 on the home page (something that can be tracked automatically) will keep performance up, they will be more likely to accept the extra cost associated.

Conclusion
---------

Automated testing is about much more than tools (often the tools are quite simple to set up). The human aspect and the methodology are much more important to get your automated testing project off the ground.

[1] See Jez Humble and David Farley's _[Continuous Delivery](http://www.amazon.com/gp/product/0321601912/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0321601912&linkCode=as2&tag=dcycle-20)_, Addison Wesley.

<!-- lang: fr -->

De nombreux projets Drupal actuellement en maintenance souffrent de dette technique : une grande partie des fonctionnalités se trouve dans la base de données et à l'extérieur de git, et le code manque de tests automatisés. De plus, les fonctionnalités sont souvent fragiles : un changement à l'une d'elles brise quelque chose qui semble sans rapport.

À mesure que notre communauté et notre industrie gagnent en maturité, les équipes s'intéressent de plus en plus aux tests automatisés. Après avoir travaillé sur plusieurs projets Drupal avec et sans tests automatisés, j'en suis venu à la conclusion que toute ligne de code qui n'est pas soumise à des tests automatisés _est du code patrimonial_ (legacy); et je suis d'accord avec Michael Feathers, qui affirme dans son livre _[Working Effectively with Legacy Code](http://www.amazon.com/gp/product/0131177052/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0131177052&linkCode=as2&tag=dcycle-20)_[1] qu'un site sans aucun test automatisé est un site patrimonial dès le moment où vous le livrez.

Mais la route vers les tests automatisés pour Drupal est, comme je l'ai appris à mes dépens, semée d'embûches, et les premières mises en œuvre de tests automatisés ont tendance à échouer. Voici quelques conseils à garder à l'esprit si votre équipe est prête à mettre en place des tests automatisés.

Conseil no 1 : utilisez un serveur d'intégration continue
-------------------------------------------

Les tests ne sont utiles que si quelqu'un les exécute réellement. Si vous n'automatisez pas l'exécution de la suite de tests à chaque push vers votre dépôt git, _personne n'exécutera vos tests, aussi bonnes que soient les intentions_.

La toute première chose à faire est de mettre en place un serveur d'intégration continue (CI) qui exécute un script chaque fois que votre dépôt git change. Pour faciliter cela, j'ai créé un [projet sur GitHub](https://github.com/alberto56/vagrant-jenkins) qui utilise Vagrant et Puppet pour mettre en place rapidement un serveur Jenkins adapté à Drupal.

Avant même de commencer à écrire des tests, assurez-vous que votre tâche d'intégration continue s'exécute réellement sur votre branche master. Lorsque votre projet réussit les tests (ce qui est facile au début, puisque vous n'en aurez pas), il sera marqué comme stable.

Remarquez que j'ai mentionné la branche master : bien que git ait des fonctionnalités de branches avancées, la seule branche que vous devriez suivre dans votre serveur de CI est votre branche stable (souvent `master`, bien que pour les projets ayant plus d'une version stable, comme Drupal lui-même, vous puissiez avoir deux ou trois branches stables).

Il est important à ce stade d'habituer l'équipe (y compris le client) à voir le tableau de bord d'intégration continue, idéalement grâce à un écran placé dans un endroit visible ([cette équipe](http://www.youtube.com/watch?v=3T5fEV5YHYo) a même branché Jenkins à un feu de circulation, ce qui attire vraiment l'attention en cas d'échec). Si votre code est marqué en échec par votre serveur de CI, vous voulez que cela se sache le plus tôt possible, et que toute l'équipe ait la responsabilité de le corriger immédiatement. Votre principal ennemi ici est la lassitude face aux échecs : *si votre branche master est brisée et que personne ne travaille à la réparer, vous vous habituerez à voir des échecs, et vous échouerez à mettre en place des tests automatisés*.

Un jour, vous voudrez ajouter de la valeur à votre tâche d'intégration continue en exécutant des vérifications [Code Review](https://drupal.org/project/coder), et d'autres outils d'analyse de code comme [Pdepend](http://pdepend.org). Avec ce genre d'outils, vous pouvez obtenir une perspective historique sur des mesures comme le respect des [normes de codage de Drupal](https://drupal.org/coding-standards), le nombre de lignes de code par fonction, l'abstraction du code, et ainsi de suite. J'aime même que ma tâche Jenkins prenne une capture d'écran de mon site à chaque push (avec [PhantomJS](http://phantomjs.org)), et compare la dernière capture à la précédente avec l'utilitaire `compare` d'[ImageMagick](http://www.imagemagick.org).

Essentiellement, tous les tests et analyses que vous pouvez faire en ligne de commande devraient être faits dans votre tâche d'intégration continue.

Si c'est bien fait, et si vous avez une grande confiance en votre suite de tests, vous pourrez un jour utiliser votre serveur de CI pour [déployer en continu](/fr/blogue/46/continuous-deployment-drupal-style/) en préproduction, mais ne brûlons pas les étapes.

Conseil no 2 : testez votre code, pas la base de données
----------------------------------------

La plupart des développeurs Drupal à qui j'ai parlé créent leur environnement de développement local en mettant leur dépôt git à jour et en clonant la base de données de production.

Ils ont aussi tendance à cloner la base de données de production ou de préproduction vers Jenkins dans leur intégration continue.

Pour moi, c'est la mauvaise approche, comme je l'ai [documenté dans cet article de blogue](/fr/blogue/48/do-not-clone-database/).

Essentiellement, tous les tests que vous écrivez devraient se trouver dans votre dépôt git et se limiter à tester ce qui est dans le dépôt git. Si vous essayez de tester la base de données de production, voici un scénario typique :

 * Quelqu'un fera quelque chose à votre base de données qui brisera un test.

 * Votre tâche Jenkins clonera la base de données, exécutera le test, et échouera.

 * Une autre personne fera un autre changement à la base de données, et votre test réussira maintenant.

Vous verrez alors un historique d'échecs qui indiquera des problèmes extérieurs à votre code. Ceux-ci seront très difficiles à reproduire et à corriger.

Gardez à l'esprit que les tests que vous écrivez devraient dépendre d'un _point de départ connu et fiable_ : vous devriez pouvoir reproduire de façon constante un environnement menant à une réussite ou à un échec. Les Simpletests de Drupal ignorent complètement la base de données hôte actuelle et créent une nouvelle base de données à partir de zéro juste pour les tests, puis la détruisent.

Comment faire? D'abord, j'utilise toujours un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), dont le travail est de remplir la base de données avec tout ce qui rend votre site unique : activer le module de déploiement de site devrait activer tous les modules utilisés par votre site et, avec [Features](http://drupal.org/project/features) et les modules connexes, déployer toutes les vues, tous les types de contenu, etc., définir toutes les variables et définir le thème par défaut. Le module de déploiement de site peut ensuite être utilisé par les nouveaux développeurs de votre équipe qui ont besoin d'un environnement de développement, et aussi par le serveur de CI, _le tout sans cloner la base de données_. Si vous avez besoin de contenu factice pour le développement, vous pouvez utiliser l'utilitaire `devel_generate` de [Devel](https://drupal.org/project/devel), avec [cette astuce](https://drupal.org/node/1748302) pour rendre votre contenu généré plus réaliste.

Lorsqu'un bogue est signalé sur votre site de production, vous devriez le reproduire de façon constante dans votre contenu factice, puis exécuter votre test sur la simulation, et non sur les vraies données. L'utilisation de Wysiwyg en est un exemple : souvent, `lorem ipsum` fonctionne bien, mais dès que le client commence à faire des copier-coller à partir de Word, toutes sortes de problèmes surgissent. Du balisage simulé, semblable à celui généré par Word, est le genre de chose que votre test devrait mettre en place, puis vérifier.

Si vous participez à un projet hautement critique, vous voudrez peut-être un jour exécuter certains tests sur un clone de votre base de données de production mais, à mon avis, cela ne devrait pas être tenté avant d'avoir une couverture de tests et des mesures adéquates pour votre code lui-même. Si vous testez un clone de votre base de données de production et qu'un bogue est trouvé, reproduisez-le dans une simulation, ajoutez un test pour confirmer le bogue, et corrigez votre code. Corriger votre code pour régler un problème en production sans d'abord simuler le problème, _et tester la simulation_, ne fait que produire plus de code patrimonial.

Conseil no 3 : comprenez l'effort requis
--------------------------------------

Les tests prennent du temps. Si votre client ou votre employeur les demande, ce désir doit s'accompagner des ressources appropriées. Vers le début d'un projet, vous pouvez facilement doubler toutes les estimations de temps, et les bénéfices viendront plus tard.

<img src="/assets/img/2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing/pyramid2.png" />

Les parties prenantes ne peuvent pas s'attendre à la même vélocité pour un projet avec et sans tests automatisés : si vous mettez les tests en œuvre correctement, vos démonstrations de fin de sprint contiendront moins de fonctionnalités. En revanche, une fois que vous aurez atteint votre point d'équilibre (voir le graphique ci-dessus), le nombre plus gérable de bogues vous permettra de continuer à travailler sur des fonctionnalités.

Conseil no 4 : commencez graduellement
-----------------------

N'essayez pas de tout tester en même temps. Si votre équipe est appelée à « mettre en place des tests automatisés » dans un projet, vous risquez fort de succomber à la paralysie si vous essayez de tout faire d'un coup.

En travaillant avec des sites patrimoniaux, ou même avec de nouveaux sites qu'il faut livrer rapidement, j'ai vu bien des équipes ne jamais livrer un seul test, et livrer plutôt des excuses comme « c'est vraiment simple, nous n'avons pas besoin de le tester » ou « il fallait absolument le livrer cette semaine ». En réalité, nous avons tendance à voir les « tests automatisés » comme insurmontables et à essayer de nous défiler.

Pour surmonter cela, je commence souvent un projet avec un seul test : trouvez dans votre code une fonction que vous pouvez soumettre à un test unitaire (aucune base de données requise), et écrivez votre premier test. Dans Drupal, vous pouvez utiliser un test unitaire Simpletest (comme dans [cet exemple](/fr/blogue/37/basic-unit-test/)) puis l'exécuter directement dans le navigateur.

Une fois satisfait, ajoutez cette ligne à votre tâche de CI pour que le test soit exécuté à chaque push :

    drush test-run mytestgroup

Une fois cela fait, il devient plus facile pour les développeurs d'écrire leurs propres tests en les ajoutant au fichier de test déjà présent.

Conseil no 5 : ne surestimez pas vos talents de développeur
-------------------------------------------------------

Nous pensons tous être de bons développeurs, et nous ne pouvons vraiment pas imaginer que quoi que ce soit tourne mal avec notre code; après tout, _il est si élégant!_ Eh bien, nous avons tort.

J'ai vu des gens vraiment intelligents écrire du code qui semble très élégant, mais qui brise quand même.

J'ai vu des développeurs ne jamais écrire de tests pour les choses simples parce qu'elles sont trop simples, et ne jamais en écrire pour les choses plus complexes parce qu'ils ne s'étaient jamais exercés avec les choses simples.

Même si vous êtes certain que votre code est si robuste qu'il ne brisera jamais, _testez-le, tout simplement_.

Conseil no 6 : commencez par ce qui est à portée de main
----------------------------------------

C'est une erreur que j'ai moi-même commise et qui s'est avérée très douloureuse. Prenons un système avec trois cas d'utilisation possibles pour l'utilisateur final. Chaque cas d'utilisation fait les mêmes appels sous-jacents à la base de données, et utilise les mêmes [fonctions pures](http://en.wikipedia.org/wiki/Pure_function) sous-jacentes.

Disons maintenant que vous utilisez un cadre de test de haut niveau comme Behat et Selenium pour tester l'interface utilisateur riche, et que vous écrivez trois tests, un par cas d'utilisation. Vous pensez (à tort, comme nous le verrons) que vous n'avez pas besoin de tests unitaires, parce que tout ce que vous voudriez vérifier avec vos tests unitaires _est déjà testé par vos tests de haut niveau de l'interface riche_.

N'oubliez pas que vos spécifications exigent aussi la prise en charge d'IE8, d'IE9, de Webkit (Safari) et de Firefox. Vous pouvez configurer Jenkins pour exécuter les tests de l'interface graphique riche avec Selenium Grid sur une machine virtuelle Windows, et d'autres choses sophistiquées.

Cette approche est mauvaise, parce que lorsque vous commencerez à avoir 5, 8, 10, 20 cas d'utilisation, vous serez tenté de continuer à simplement mettre en œuvre des dizaines de nouveaux tests coûteux de l'interface graphique riche, et vos tests finiront par prendre des heures.

D'après mon expérience, si votre suite de tests complète prend plus de deux heures à s'exécuter, les développeurs commenceront à en vouloir au processus et à ignorer les résultats, et vous serez de retour à la case départ.

Dans son livre _[Succeeding with Agile](http://www.amazon.com/gp/product/0321579364/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0321579364&linkCode=as2&tag=dcycle-20)_, Mike Cohn a proposé l'idée d'une pyramide de tests, illustrée dans le diagramme ci-dessous (vous pouvez en apprendre plus sur ce concept [dans cet article de blogue](http://martinfowler.com/bliki/TestPyramid.html)).

<img src="/assets/img/2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing/pyramid.png" />

À partir de ce concept, nous réalisons vite que :

 * Plusieurs étapes sont redondantes entre les cas d'utilisation de l'interface graphique.
 * Exactement la même fonctionnalité sous-jacente est testée plusieurs fois.

En voyant les choses sous un autre angle, nous pouvons commencer par tester nos fonctions pures avec des tests unitaires. Cela donnera des tests rapides comme l'éclair, et habituera l'équipe à ne pas mélanger les fonctions d'interface, les fonctions de base de données et les fonctions pures (pour un exemple de ce qu'il _ne faut pas faire_, voir [block_admin_display_form_submit](/fr/blogue/27/dont-perform-logic-your-hookformsubmit-use-api/) de Drupal).

Une fois que vous avez bâti une suite de tests unitaires qui a réellement de la valeur, passez à l'étape suivante : les tests qui exigent la base de données. Il faut pour cela une variante d'un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) ou une autre technique pour amener la base de données à un point de départ connu et fiable avant d'exécuter le test; c'est plus difficile à saisir, et mettre en place une tâche de CI pour ce type de tests est aussi difficile. Cependant, votre équipe sera probablement plus disposée à travailler fort pour surmonter ces obstacles en raison du succès obtenu avec les tests unitaires.

Tout ce qui précède peut être fait avec le `simpletest` du cœur de Drupal.

Enfin, lorsque vous êtes satisfait de vos suites de tests unitaires et de vos tests de base de données, vous pouvez sortir de Drupal et passer à des tests ciblés (pas tous les cas d'utilisation, seulement quelques-uns pour vous assurer que vos widgets fonctionnent) avec Behat, Mink, Selenium et des machines virtuelles Windows/IE. Si vous commencez par les choses sophistiquées, toutefois, ou en avez trop, le risque d'échec est beaucoup plus grand.

Conseil no 7 : ne sous-estimez pas la capacité des développeurs à éviter d'écrire des tests
----------------------------------------------------------------------

Si vous mettez en œuvre tous les conseils vus jusqu'ici dans cet article, quelque chose de curieux se produira : personne n'écrira de tests. Pas même vous.

Voici la psychologie derrière le fait de ne pas écrire de tests :

 * Vous avez _vraiment_ l'intention d'écrire des tests, vous voulez juste que votre fonctionnalité marche d'abord.
 * Vous travaillez fort pour que votre fonctionnalité soit prête pour la démonstration de fin de sprint.
 * Vous montrez votre fonctionnalité à l'équipe, qui l'aime bien.
 * Vous n'écrivez aucun test.

C'est ce qui vous arrivera. Et gardez à l'esprit que vous vous intéressez vraiment aux tests automatisés (assez pour avoir lu cet article jusqu'ici!). Imaginez maintenant vos coéquipiers, qui s'y intéressent moins. Ils n'ont aucune chance.

Voici quelques techniques pour amener les gens à écrire des tests :

La première est utilisée par le projet Drupal lui-même et repose sur la révision des correctifs par les pairs. Si vous soumettez un correctif au cœur et qu'il ne contient pas de tests, il ne sera pas accepté. Cela exige que tout le code soit révisé avant d'entrer dans la branche stable de votre dépôt git. Il existe des outils pour cela, comme Phabricator (n'est plus disponible), mais je n'ai jamais réussi à mettre cette approche en œuvre (si vous l'avez fait, dites-le-moi!).

La deuxième approche est d'écrire vos tests avant d'écrire une nouvelle fonctionnalité ou de corriger un bogue. C'est ce qu'on appelle le *développement piloté par les tests (TDD)*, et cela exige généralement de voir les choses sous un autre angle. Voici un scénario typique de TDD :

 * Un bogue est signalé pour le projet xyz, et il vous est assigné.

 * Vous écrivez un test pour ce bogue. Si vous ne savez pas quelque chose (la fonction n'existe pas encore, donc vous ne connaissez pas son nom; le champ n'existe pas encore, donc vous ne savez pas comment le cibler), mettez simplement quelque chose de plausible. Si votre test touche au champ body, utilisez simplement `body`. Essayez de tester tous les [chemins heureux](http://en.wikipedia.org/wiki/Happy_path) _et_ les chemins malheureux imaginables.

 * Changez maintenant de mode : votre objectif est de faire réussir le test. C'est un processus itératif qui consiste à écrire du code et aussi à *changer votre test* (votre test est du code aussi, ne l'oubliez pas!). Par exemple, le nom machine du champ body n'est peut-être pas `body` mais quelque chose comme `field_body[`und`][0]`. Si c'est le cas, changez le test, pourvu que l'esprit du test demeure.

Les techniques ci-dessus, et des outils de couverture de code comme [code_coverage](https://drupal.org/project/code_coverage) ou l'expérimental [cover](https://drupal.org/sandbox/znerol/2004464), que j'aime bien, vous aideront à écrire des tests, mais changer l'approche d'une équipe ne se fait que par un travail acharné, de la sensibilisation, des présentations, des articles de blogue, et ainsi de suite.

Conseil no 8 : ne contournez pas votre processus
----------------------------------

Lorsqu'il devient difficile d'écrire des tests, vous pourriez vous dire que, juste cette fois, vous ne testerez pas quelque chose. Un exemple typique, que j'ai vu projet après projet, est la communication avec des systèmes externes et des API externes. Comme nous ne contrôlons pas le système externe, il est difficile de le tester, n'est-ce pas? C'est vrai, mais pas impossible. Si vous avez prévu assez de temps dans vos estimations pour bien faire les choses, vous pourrez mettre en œuvre des [objets fictifs (mock objects)](http://en.wikipedia.org/wiki/Mock_object), en vous assurant de tout tester.

Par exemple, dans [cet article de blogue](/fr/blogue/38/case-study-installing-mock-objects-testing-drupal-nuxeo-synchronisation/), je montre comment j'ai utilisé le module [Mockable](https://drupal.org/project/mockable) pour définir des objets fictifs afin de tester l'intégration entre Drupal et un système de déploiement de contenu.

Vous rencontrerez des situations où la mise en œuvre de tests semble très difficile mais, quel que soit l'effort que j'ai consacré à mettre en place des tests automatisés pour quelque chose, je ne l'ai jamais regretté.

Conseil en prime : toute l'équipe devrait s'approprier les tests
------------------------------------------------------

Pour réussir, vos tests ne peuvent pas être imposés par un seul membre de l'équipe. Entendez-vous plutôt sur ce qui devrait être testé pendant la planification de vos sprints.

Par exemple, certains développeurs (dont moi) aiment avoir à peu près zéro erreur de style Drupal. D'autres ne voient pas vraiment l'intérêt d'utiliser deux espaces au lieu d'une tabulation. Si vous ne vous entendez pas sur ce qui définit un échec (plus de 100 erreurs de style mineures? 1000? Aucun seuil?), les développeurs seront contrariés d'avoir à le corriger.

Comme, en Agile, votre client fait aussi partie de l'équipe, il est bon de le faire participer à la définition de ce que vous testez, en lui présentant les coûts et les avantages de chaque test. Votre client ne sait peut-être pas ce qu'est une requête MySQL, mais si on lui dit que garder le nombre de requêtes sous 100 sur la page d'accueil (ce qui peut être suivi automatiquement) maintiendra la performance, il sera plus enclin à accepter le coût supplémentaire associé.

Conclusion
---------

Les tests automatisés, c'est bien plus que des outils (souvent, les outils sont assez simples à mettre en place). L'aspect humain et la méthodologie sont beaucoup plus importants pour faire décoller votre projet de tests automatisés.

[1] Voir _[Continuous Delivery](http://www.amazon.com/gp/product/0321601912/ref=as_li_tf_tl?ie=UTF8&camp=1789&creative=9325&creativeASIN=0321601912&linkCode=as2&tag=dcycle-20)_, de Jez Humble et David Farley, Addison Wesley.
