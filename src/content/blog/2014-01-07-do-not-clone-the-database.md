---
title: Do not clone the database
translated_title: "Ne clonez pas la base de données"
id: 48
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1389121643
tags:
  - blog
  - planet
permalink: /blog/48/do-not-clone-database/
redirect_from:
  - /blog/48/
  - /node/48/
---

<!-- lang: en -->

It is generally agreed that cloning the database downstream (that is, from development toward production) is a bad idea, if only because by doing so all production content is lost; most developers use [Features](http://drupal.org/project/features), [Context](http://drupal.org/project/context), some variation on a [site deployment module](/en/blog/44/what-site-deployment-module/), or a rudimentary written procedure to move new configuration downstream.

However, in a dev-stage-production workflow, the database is often still periodically cloned back upstream:

<img src="/assets/img/2014-01-07-do-not-clone-the-database/environment_flow.png" style="width:100%"/>

In such an approach, anything not in [Features](http://drupal.org/project/features) or a [site deployment module](/en/blog/44/what-site-deployment-module/) exists solely in the database. For example: any content, your default theme, and other information (such as variables not exported with [Strongarm](http://drupal.org/project/strongarm) or block placement information not exported with [Context](http://drupal.org/project/context)) are defined only in your database and not in code. Therefore, to create a realistic development environment, it is tempting to clone your database.

I'll explain why I think database cloning is the wrong approach, and then look at other ways to achieve the same goals. Finally, I'll look at some situations where cloning the database is a good idea.

Why is cloning the database the wrong approach?
-----------------------------------------------

Cloning the database is wrong for the following reasons:

 * The database is not under version control.
 * The database is not a known-good starting point.
 * Database cloning makes automated testing harder.
 * Database cloning makes continuous integration harder.
 * What if there is more than one "production" site?
 * Your production database may be very large.
 * Your production database may contain sensitive data.
 * Fixes to a cloned database will "work on my machine", but not elsewhere.

### The database is not under version control ###

In Drupal, the database contains all configuration, content types, variables, views, and content; and none of this is under version control.

A good development practice is to put everything _except content_ into code, and into version control, via Features, Context, Strongarm, and a site deployment module. These are code and can be kept under version control.

### The database is not a known-good starting point ###

One important aspect of writing modern software is the importance of automated testing, and the importance of _knowing that our test will always yield the same result_. This is the concept of a known good starting point, discussed in the book [Continuous Delivery](http://www.amazon.com/Continuous-Delivery-Deployment-Automation-Addison-Wesley/dp/0321601912). The production database changes continually, for example when new comments or content are added. If your tests, either manual or automated, depend on a cloned production database, there is always a chance that different versions of the database will be yield different test results.

### Database cloning makes automated testing harder ###

Because of the importance of having a known-good starting point, Drupal automated tests which require the database always work in the following manner:

 * Build a brand-new temporary (throw-away) database _from scratch_.
 * Perform a plain installation.
 * Create the required content and set the required configuration.
 * Perform the test.
 * Discard the throw-away database.

For example, let's say you have a block appear when there are more than 20 registered users on your site. The only way to accurately test this is to have your test control the number of users, and test the presence or absence of your block. If the only way to deploy a new environment with your site is to clone the database, the test has no real way of creating the conditions (active theme, block placement, active modules) to run this test.

However, if you are using Features and a [site deployment module](/en/blog/44/what-site-deployment-module/), all your tests needs to do for the above example is to:

 * (1) Enable your site deployment module.
 * (2) Make sure the special block does not appear.
 * (3) Create the 20 users.
 * (4) Make sure the block does appear.

### Database cloning makes continuous integration harder ###

Continuous integration (CI) and continuous deployment are quite popular these days, with good reason, because without CI, automated testing is not that useful (because developers tend to ignore tests).

Basically, CI runs a script on every push to version control. So: every time there is a change to the code base, the tests can be run and either pass or fail.

I have seen many shops experiment with continuous integration, and in many cases the Drupal site is recreated by cloning the production database. Therefore, the CI server's test site is always in an unknown, unversioned state. So when a test fails, it is impossible to say whether a change to the database caused the fail, or a change to the code did.

In my experience this causes frustration and confusion, and eventually will cause your CI server to be worthless, and hence abandoned.

### What if there is more than one "production" site? ###

When we are cloning the production site's database, what do we mean exactly? Take the following example: we are developing a code base for a university with dozens of faculties. Each faculty uses the same code base but a different theme, and some slightly different settings.

It doesn't make sense for new developers to clone one production database rather than another for development, so often a random choice is made, leading to uncertainty.

Consider your codebase to be a software product which can be deployed on any number of sites, just as any software. Would it make sense for developers of a word processor to clone the computer of one of their clients during routine development?

### Your production database may be very large ###

Beyond the logical considerations, cloning production databases can be unwieldy, requiring one to remove cache tables, finding a mechanism to either copy all files and images, ignore them, or use placeholder files and images (that does not feel right, no?). Still, you can quickly find yourself with very large databases.

### Your production database may contain sensitive data ###

Once your production site actually starts being used, you end up with much sensitive data there: email addresses, hashed passwords, order history, addresses, or worse. Consider the consequences if you dump this database on a developer's laptop (which will eventually be stolen or lost).

### Fixes to a cloned database will "work on my machine", but not elsewhere ###

So you've cloned a database on your laptop, and you changed some configuration on administration pages, and now the problem seems fixed, you've made a demo for your team and your client. The next part is messy though: a list of admin screens to click through on the production site to reproduce the fix (ugh!), or, as I've already seen, cloning the development database _downstream_ (double-ugh!). Both methods are error-prone and do not record the fix in version control, so a month from now you'll forget how it was done. In fact, you will find yourself in a sysyphian effort of repeatedly fixing the same problem over and over, and explaining to your clients and your team, with the help of out-of-date wiki pages, email exchanges and undecipherable comments on issue queues, that you are not an incompetent oaf.

What are the alternatives to database cloning?
----------------------------------------------

We generally clone the database to have a realistic development environment. Among other things, during development, we need to have:

 * The same configuration and features.
 * Realistic content.
 * Some exact problem-causing content.

This is possible without cloning the database. Here are some tips and techniques.

### Getting the same configuration and features as production ###

In an ideal world any Drupal site should be deployable without cloning the database, by getting the code from git and enabling the [site deployment module](/en/blog/44/what-site-deployment-module/).

You are most likely, however, to inherit a site which is a mess: no site deployment module, no tests, with [Features](http://drupal.org/project/features), if they exist at all, likely to be overridden on the production site. On some projects you'd be lucky to even have a git repo.

One might think that for such sites, which we'll call legacy sites for the purpose of this article, cloning the production database is the only viable option. Unfortunately, that is true, but it should only be a temporary solution, to give you time to extract the important configuration into code, and to create a [site deployment module](/en/blog/44/what-site-deployment-module/).

Let's say, for example, I get a work request to "fix a little bug on a site which is almost ready". The first thing I do is to clone the entire site to my laptop, with the database and all, and and determine which configurations, features, and variables are affected by the bug. Let's say the site in question has 20 content types, 20 views, 50 enabled modules, three languages and a custom theme.

But the bug in question only affects 2 content types, one view, 3 modules and does not require the custom theme or i18n. I would start by generating a feature (if one does not exist) with the required views and content types, and a site deployment module with the feature as a dependency and a [basic automated test](/en/blog/30/basic-test/). Now I can use test-driven development to fix my bug, push everything back to version control and to my continuous integration server, and deploy to production using drush.

Thus, every time an issue is being worked on, a site gradually moves from being a legacy site to a modern, tested site with continuous integration (don't do it all at once as you will get discouraged).

### Realistic content ###

For developers, [Devel](https://drupal.org/project/devel)'s `devel_generate` module is great for generating `lorem ipsum` content with dummy images, so even if you don't clone your database, you can still get, say, 50 (or 1000) blog posts with 5 (or 50) comments each.

During automated testing, several [DrupalWebTestCase API functions](https://api.drupal.org/api/drupal/modules%21simpletest%21drupal_web_test_case.php/class/DrupalWebTestCase/7) allow you to create as much dummy content as you want, being as specific as you want.

### Some exact problem-causing content ###

I have recently had to deal with a bug where the a site's "layout was periodically going berserk". That was the exact issue title, and I was lucky because my client was thoughtful enough to provide a screenshot and even the source code.

This problem could be tracked down to a often-seen misconfiguration of views and marked-up content: views would _trim_ all body fields to 100 characters, which works fine with standard lorem ipsum, but in the real world the client was using markup in the content, so if a &lt;div&gt; tag would appear before the 100 character mark, but end after it, the ending tag would be omitted, screwing up the html.

Several colleagues who are used to cloning the database concluded that this a limitation of generated content.

I see this situation as more of an opportunity, and have come up with [a way of altering generated lorum ipsum](https://drupal.org/comment/7834865#comment-7834865) to suit your needs. So, when starting to work on such an issue, first make sure that your generated content better reflects real content, both for developers and for the automated tests.

When is it OK to clone the database?
------------------------------------

"*Don't clone the database*" is a good rule of thumb, but in some cases [cloning the database](/en/blog/33/using-drush-and-ssh-clone-remote-database/) is good idea, for example in the following cases:

 * For backups and restores.
 * For hard-to-debug "production-only" problems.
 * As a temporary measure to update a legacy site.
 * For proproduction environments.

### For backups and restores ###

Code is not everything. The database contains your content, so you need to have a strategy to clone your database somewhere nightly, test it often, and make sure you can restore it. This is mot easily done by cloning the database.

### For hard-to-debug "production-only" problems ###

Once in a while, you will have a problem which only manifests itself on a production site. Reproducing this type of problem systematically can be best achieved by cloning your production database to figure out what the problem is (never work directly on production, of course).

### As a temporary measure to update a legacy site ###

As mentioned in *"Getting the same configuration and features as production"*, above, most projects are a complete mess once you get your hands on them. We'll call these legacy sites. The only way to move important configuration information into code is often to clone these sites temporarily until you have working [Features](http://drupal.org/project/features) and a [site deployment module](/en/blog/44/what-site-deployment-module/).

### For proproduction environments ###

For some critical projects, you might decide to [continually deploy](/en/blog/46/continuous-deployment-drupal-style/), but not directly to production. In such circumstances, you might have your Jenkins projects continually deploy to a preproduction site (cloned from production before each deployment), to give the team, and the client, a few hours or a day to walk through the changes before approving them for deployment to production.

Conclusion
----------

Since being interested in Drupal dev-stage-prod, deployment and testing, I have often come across colleagues who systematically cloned the database, and have always felt uneasy about it, and in writing this post I have set out to explain why. The post turned out _a lot_ longer than I thought, and the main take-away is that we should all consider our sites as software products, not single-use sites.

As software products, we need standardized deployment methods, both initial and incremental, via a [site deployment module](/en/blog/44/what-site-deployment-module/).

As software products, we also need to implement modern testing and continuous integration techniques.

As software products, we need to be able to deploy anywhere, with no environment dependant on any other.

Such a focus on reproducibility will hopefully pave the way to more dependable tests, a better understanding of what is content and what is configuration, and faster, more efficient and more consistent development.

<!-- lang: fr -->

Il est généralement admis que cloner la base de données vers l'aval (c'est-à-dire du développement vers la production) est une mauvaise idée, ne serait-ce que parce que tout le contenu de production est alors perdu; la plupart des développeurs utilisent [Features](http://drupal.org/project/features), [Context](http://drupal.org/project/context), une variante d'un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), ou une procédure écrite rudimentaire pour amener la nouvelle configuration vers l'aval.

Cependant, dans un flux de travail dev-stage-production, la base de données est souvent encore clonée périodiquement vers l'amont :

<img src="/assets/img/2014-01-07-do-not-clone-the-database/environment_flow.png" style="width:100%"/>

Dans une telle approche, tout ce qui n'est pas dans [Features](http://drupal.org/project/features) ou dans un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) n'existe que dans la base de données. Par exemple : tout contenu, votre thème par défaut et d'autres renseignements (comme les variables non exportées avec [Strongarm](http://drupal.org/project/strongarm) ou l'emplacement des blocs non exporté avec [Context](http://drupal.org/project/context)) ne sont définis que dans votre base de données, et non dans le code. Pour créer un environnement de développement réaliste, il est donc tentant de cloner votre base de données.

J'expliquerai pourquoi je pense que cloner la base de données est la mauvaise approche, puis je verrai d'autres façons d'atteindre les mêmes objectifs. Enfin, je verrai quelques situations où cloner la base de données est une bonne idée.

Pourquoi cloner la base de données est-il la mauvaise approche?
-----------------------------------------------

Cloner la base de données est une erreur pour les raisons suivantes :

 * La base de données n'est pas sous contrôle de version.
 * La base de données n'est pas un point de départ connu et fiable.
 * Le clonage de la base de données rend les tests automatisés plus difficiles.
 * Le clonage de la base de données rend l'intégration continue plus difficile.
 * Et s'il y a plus d'un site de « production »?
 * Votre base de données de production peut être très volumineuse.
 * Votre base de données de production peut contenir des données sensibles.
 * Les corrections faites à une base de données clonée « fonctionnent sur ma machine », mais pas ailleurs.

### La base de données n'est pas sous contrôle de version ###

Dans Drupal, la base de données contient toute la configuration, les types de contenu, les variables, les vues et le contenu; et rien de cela n'est sous contrôle de version.

Une bonne pratique de développement est de tout mettre, _sauf le contenu_, dans le code et sous contrôle de version, au moyen de Features, de Context, de Strongarm et d'un module de déploiement de site. Tout cela est du code et peut être gardé sous contrôle de version.

### La base de données n'est pas un point de départ connu et fiable ###

Un aspect important de l'écriture de logiciels modernes est l'importance des tests automatisés, et l'importance de _savoir que notre test donnera toujours le même résultat_. C'est le concept de point de départ connu et fiable, abordé dans le livre [Continuous Delivery](http://www.amazon.com/Continuous-Delivery-Deployment-Automation-Addison-Wesley/dp/0321601912). La base de données de production change continuellement, par exemple lorsque de nouveaux commentaires ou du contenu sont ajoutés. Si vos tests, manuels ou automatisés, dépendent d'une base de données de production clonée, il est toujours possible que différentes versions de la base de données donnent des résultats différents.

### Le clonage de la base de données rend les tests automatisés plus difficiles ###

En raison de l'importance d'avoir un point de départ connu et fiable, les tests automatisés de Drupal qui exigent la base de données fonctionnent toujours de la façon suivante :

 * Construire une toute nouvelle base de données temporaire (jetable) _à partir de zéro_.
 * Effectuer une installation de base.
 * Créer le contenu requis et définir la configuration requise.
 * Effectuer le test.
 * Jeter la base de données temporaire.

Par exemple, disons qu'un bloc apparaît lorsqu'il y a plus de 20 utilisateurs inscrits sur votre site. La seule façon de tester cela avec exactitude est que votre test contrôle le nombre d'utilisateurs, et vérifie la présence ou l'absence de votre bloc. Si la seule façon de déployer un nouvel environnement avec votre site est de cloner la base de données, le test n'a aucun vrai moyen de créer les conditions (thème actif, emplacement des blocs, modules actifs) nécessaires à son exécution.

Cependant, si vous utilisez Features et un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/), tout ce que votre test doit faire pour l'exemple ci-dessus est :

 * (1) Activer votre module de déploiement de site.
 * (2) S'assurer que le bloc spécial n'apparaît pas.
 * (3) Créer les 20 utilisateurs.
 * (4) S'assurer que le bloc apparaît.

### Le clonage de la base de données rend l'intégration continue plus difficile ###

L'intégration continue (CI) et le déploiement continu sont très populaires de nos jours, avec raison, parce que sans CI, les tests automatisés ne sont pas si utiles (les développeurs ayant tendance à ignorer les tests).

Essentiellement, la CI exécute un script à chaque push vers le contrôle de version. Ainsi, chaque fois que le code change, les tests peuvent être exécutés et réussir ou échouer.

J'ai vu de nombreuses agences expérimenter avec l'intégration continue et, dans bien des cas, le site Drupal est recréé en clonant la base de données de production. Le site de test du serveur de CI est donc toujours dans un état inconnu et non versionné. Lorsqu'un test échoue, il est donc impossible de dire si c'est un changement à la base de données ou un changement au code qui a causé l'échec.

D'après mon expérience, cela cause de la frustration et de la confusion, et finit par rendre votre serveur de CI inutile, et donc abandonné.

### Et s'il y a plus d'un site de « production »? ###

Lorsque nous clonons la base de données du site de production, que voulons-nous dire exactement? Prenons l'exemple suivant : nous développons du code pour une université ayant des dizaines de facultés. Chaque faculté utilise le même code, mais un thème différent, et des paramètres légèrement différents.

Il n'est pas logique que les nouveaux développeurs clonent une base de données de production plutôt qu'une autre pour le développement; un choix aléatoire est donc souvent fait, ce qui mène à l'incertitude.

Considérez votre code comme un produit logiciel qui peut être déployé sur un nombre quelconque de sites, comme n'importe quel logiciel. Serait-il logique que les développeurs d'un traitement de texte clonent l'ordinateur d'un de leurs clients pendant le développement courant?

### Votre base de données de production peut être très volumineuse ###

Au-delà des considérations logiques, le clonage de bases de données de production peut être lourd : il faut retirer les tables de cache, et trouver un mécanisme pour copier tous les fichiers et toutes les images, les ignorer, ou utiliser des fichiers et des images provisoires (cela ne semble pas très juste, non?). Malgré tout, vous pouvez vite vous retrouver avec de très grosses bases de données.

### Votre base de données de production peut contenir des données sensibles ###

Une fois que votre site de production commence réellement à être utilisé, vous vous retrouvez avec beaucoup de données sensibles : adresses courriel, mots de passe hachés, historique de commandes, adresses, ou pire. Pensez aux conséquences si vous déposez cette base de données sur le portable d'un développeur (qui finira par être volé ou perdu).

### Les corrections faites à une base de données clonée « fonctionnent sur ma machine », mais pas ailleurs ###

Vous avez donc cloné une base de données sur votre portable, vous avez changé de la configuration dans des pages d'administration, le problème semble maintenant corrigé, et vous avez fait une démonstration à votre équipe et à votre client. La suite est toutefois désordonnée : une liste d'écrans d'administration à parcourir sur le site de production pour reproduire la correction (ouf!) ou, comme je l'ai déjà vu, le clonage de la base de données de développement _vers l'aval_ (double ouf!). Les deux méthodes sont sujettes aux erreurs et ne consignent pas la correction dans le contrôle de version; dans un mois, vous aurez donc oublié comment elle a été faite. En fait, vous vous retrouverez dans un travail de Sisyphe, à corriger encore et encore le même problème, et à expliquer à vos clients et à votre équipe, à l'aide de pages wiki périmées, d'échanges de courriels et de commentaires indéchiffrables dans des files de billets, que vous n'êtes pas un incompétent.

Quelles sont les solutions de rechange au clonage de la base de données?
----------------------------------------------

Nous clonons généralement la base de données pour avoir un environnement de développement réaliste. Entre autres choses, pendant le développement, nous devons avoir :

 * La même configuration et les mêmes fonctionnalités.
 * Du contenu réaliste.
 * Du contenu précis qui cause des problèmes.

C'est possible sans cloner la base de données. Voici quelques conseils et techniques.

### Obtenir la même configuration et les mêmes fonctionnalités qu'en production ###

Dans un monde idéal, tout site Drupal devrait pouvoir être déployé sans cloner la base de données, en obtenant le code de git et en activant le [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/).

Il est toutefois plus probable que vous héritiez d'un site en désordre : aucun module de déploiement de site, aucun test, et des [Features](http://drupal.org/project/features) qui, si elles existent, ont probablement été modifiées sur le site de production. Dans certains projets, vous serez chanceux d'avoir ne serait-ce qu'un dépôt git.

On pourrait penser que pour de tels sites, que nous appellerons des sites patrimoniaux pour les besoins de cet article, cloner la base de données de production est la seule option viable. Malheureusement, c'est vrai, mais ce ne devrait être qu'une solution temporaire, pour vous donner le temps d'extraire la configuration importante dans du code, et de créer un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/).

Disons, par exemple, qu'on me demande de « corriger un petit bogue sur un site presque prêt ». La première chose que je fais est de cloner tout le site sur mon portable, base de données comprise, et de déterminer quelles configurations, fonctionnalités et variables sont touchées par le bogue. Disons que le site en question a 20 types de contenu, 20 vues, 50 modules activés, trois langues et un thème sur mesure.

Mais le bogue en question ne touche que 2 types de contenu, une vue et 3 modules, et n'exige ni le thème sur mesure ni i18n. Je commencerais par générer une feature (s'il n'en existe pas) avec les vues et types de contenu requis, et un module de déploiement de site ayant la feature comme dépendance et un [test automatisé de base](/fr/blogue/30/basic-test/). Je peux maintenant utiliser le développement piloté par les tests pour corriger mon bogue, tout pousser vers le contrôle de version et mon serveur d'intégration continue, et déployer en production avec drush.

Ainsi, chaque fois qu'on travaille sur un billet, un site passe graduellement de l'état de site patrimonial à celui de site moderne et testé, avec intégration continue (ne faites pas tout d'un coup, vous vous découragerez).

### Du contenu réaliste ###

Pour les développeurs, le module `devel_generate` de [Devel](https://drupal.org/project/devel) est excellent pour générer du contenu `lorem ipsum` avec des images factices; même si vous ne clonez pas votre base de données, vous pouvez donc obtenir, disons, 50 (ou 1000) articles de blogue avec 5 (ou 50) commentaires chacun.

Pendant les tests automatisés, plusieurs [fonctions de l'API DrupalWebTestCase](https://api.drupal.org/api/drupal/modules%21simpletest%21drupal_web_test_case.php/class/DrupalWebTestCase/7) vous permettent de créer autant de contenu factice que vous le voulez, avec toute la précision voulue.

### Du contenu précis qui cause des problèmes ###

J'ai récemment dû m'occuper d'un bogue où la « mise en page d'un site devenait périodiquement folle ». C'était le titre exact du billet, et j'ai été chanceux que mon client ait la prévenance de fournir une capture d'écran et même le code source.

Le problème a pu être attribué à une mauvaise configuration fréquente des vues, combinée à du contenu balisé : les vues _tronquaient_ tous les champs body à 100 caractères, ce qui fonctionne bien avec du lorem ipsum standard, mais dans la réalité le client utilisait du balisage dans le contenu; si une balise &lt;div&gt; apparaissait avant le 100e caractère mais se terminait après, la balise de fermeture était omise, ce qui brisait le html.

Plusieurs collègues habitués à cloner la base de données en ont conclu qu'il s'agit d'une limite du contenu généré.

Je vois plutôt cette situation comme une occasion, et j'ai trouvé [une façon de modifier le lorem ipsum généré](https://drupal.org/comment/7834865#comment-7834865) selon vos besoins. Ainsi, en commençant à travailler sur un tel billet, assurez-vous d'abord que votre contenu généré reflète mieux le contenu réel, tant pour les développeurs que pour les tests automatisés.

Quand est-il acceptable de cloner la base de données?
------------------------------------

« *Ne clonez pas la base de données* » est une bonne règle générale, mais dans certains cas [cloner la base de données](/fr/blogue/33/using-drush-and-ssh-clone-remote-database/) est une bonne idée, par exemple :

 * Pour les sauvegardes et les restaurations.
 * Pour les problèmes difficiles à déboguer qui ne surviennent qu'en production.
 * Comme mesure temporaire pour mettre à jour un site patrimonial.
 * Pour les environnements de préproduction.

### Pour les sauvegardes et les restaurations ###

Le code n'est pas tout. La base de données contient votre contenu; il vous faut donc une stratégie pour cloner votre base de données quelque part chaque nuit, la tester souvent, et vous assurer de pouvoir la restaurer. Le plus simple est de cloner la base de données.

### Pour les problèmes difficiles à déboguer qui ne surviennent qu'en production ###

De temps à autre, vous aurez un problème qui ne se manifeste que sur un site de production. La meilleure façon de reproduire systématiquement ce type de problème est de cloner votre base de données de production pour déterminer quel est le problème (ne travaillez jamais directement en production, bien sûr).

### Comme mesure temporaire pour mettre à jour un site patrimonial ###

Comme mentionné dans *« Obtenir la même configuration et les mêmes fonctionnalités qu'en production »*, ci-dessus, la plupart des projets sont un désordre complet lorsque vous en héritez. Nous les appellerons des sites patrimoniaux. La seule façon de déplacer la configuration importante dans le code est souvent de cloner ces sites temporairement, jusqu'à ce que vous ayez des [Features](http://drupal.org/project/features) fonctionnelles et un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/).

### Pour les environnements de préproduction ###

Pour certains projets critiques, vous pourriez décider de [déployer en continu](/fr/blogue/46/continuous-deployment-drupal-style/), mais pas directement en production. Dans de telles circonstances, vos projets Jenkins pourraient déployer en continu sur un site de préproduction (cloné à partir de la production avant chaque déploiement), pour donner à l'équipe et au client quelques heures ou une journée pour parcourir les changements avant de les approuver pour le déploiement en production.

Conclusion
----------

Depuis que je m'intéresse au dev-stage-prod, au déploiement et aux tests dans Drupal, j'ai souvent rencontré des collègues qui clonaient systématiquement la base de données, et j'ai toujours ressenti un malaise à ce sujet; en écrivant cet article, j'ai voulu expliquer pourquoi. L'article s'est avéré _beaucoup_ plus long que je le pensais, et l'essentiel à retenir est que nous devrions tous considérer nos sites comme des produits logiciels, et non comme des sites à usage unique.

Comme pour tout produit logiciel, il nous faut des méthodes de déploiement standardisées, tant initiales qu'incrémentielles, au moyen d'un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/).

Comme pour tout produit logiciel, nous devons aussi mettre en œuvre des techniques modernes de test et d'intégration continue.

Comme pour tout produit logiciel, nous devons pouvoir déployer n'importe où, sans qu'aucun environnement ne dépende d'un autre.

Une telle insistance sur la reproductibilité ouvrira, espérons-le, la voie à des tests plus fiables, à une meilleure compréhension de ce qui est du contenu et de ce qui est de la configuration, et à un développement plus rapide, plus efficace et plus cohérent.
