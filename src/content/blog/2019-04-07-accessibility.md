---
title:  "An approach to automating Drupal accessibility tests"
translated_title: "Une approche pour automatiser les tests d'accessibilité de Drupal"
date:   2019-04-07
tags:
  - blog
  - planet
id: 2019-04-07
permalink: /blog/2019-04-07/accessibility/
redirect_from:
  - /blog/2019-04-07/
---

<!-- lang: en -->

Accessibility tests can be automated to a degree, but not completely; to succeed at accessibility, it needs to be a mindset shared by developers, UX and front-end folks, business people and other stakeholders. In this article, we will attempt to run tests and produce meaningful metrics which can help teams who are already committed to produce more accessible websites.

Premise
-----

Say your team is developing a Drupal 8 site and you have decided that you want to reduce its accessibility issues by 50% over the course of six months.

In this article, we will look at a subset of accessibility issues which can be automatically checked -- color contrast, placement of tags and HTML attributes, for example. Furthermore, we will only test the code itself with some dummy data, not actual live data or environment. Therefore, if you use the approach outlined in this article, it is best to do so within a global approach which includes stakeholder training; and automated and manual monitoring of live environments, all of which are outside the scope of this article.

Approach
-----

Your team is probably perpetually "too busy" to fix accessibility issues; and therefore too busy to read and process reports with dozens, perhaps hundreds, of accessibility problems on thousands of pages.

Instead of expecting teams to process accessibility reports, we will use a **threshold** approach:

First, **determine a standard** towards which you'd like to work, for example WCAG 2.0 AA is more stringent than WCAG 2.0 A (but if you're working on a U.S. Government website, WCAG 2 AA is mandated by the Americans with Disabilities Act). Be realistic as to the level of effort your team is ready to deploy.

Next (we'll see how to do this later), **figure out which pages** you'd like to test against: perhaps one article, one event page, the home page, perhaps an internal page for logged in users.

In this article, to keep things simple, we'll test for:

* the home page;
* an public-facing internal page, /node/1;
* the /user page for users who are logged in;
* the node editing form at /node/1/edit (for users who are logged in, obviously).

Running accessibility checks on each of the above pages, we will end up with our **baseline threshold**, the current number of errors, for example this might be:

* 6 for the home page
* 6 for /node/1
* 10 for /user
* 10 for /node/1/edit

We will then make our tests fail if there are more errors on a given page than we allow for. The test should pass at first, and this approach meets several objectives:

* First, have an idea of the state of your site: are there 10 accessibility errors on the home page, or 1000?
* Fail immediately if a developer opens a pull request where the number of accessibility errors increases past the threshold for any given page. For example, if a widget is added to the /user page which makes the number of accessibility errors jump to 12 (in this example), we should see a failure in our continuous integration infrastructure because `12 >= 10`.
* Provide your team with the tools to **reduce the threshold over time**. Concretely, a discussion with all stakeholders can be had once the initial metrics are in place; a decision might be made that we want to reduce thresholds for each page by 50% within 6 months. This allows your technical team to justify the prioritization of time spent on accessibility fixes vs. other tasks seen by able-bodied stakeholders as having a more direct business value.

Principles
-----

### Principle #1: Docker for everything

Because we want to run tests on a continuous integration server, we want to avoid dependencies. Specifically, we want a system which does not require us to install specific versions of MySQL, PHP, headless browsers, accessibility checkers, etc. All our dependencies will be embedded into our project using Docker and Docker Compose. That way, all you need to install in order to run your project and test for accessibility (and indeed other tests) is Docker, which in most cases includes Docker Compose.

### Principle #2: A starter database

In our continous integration setup, will will be testing our code on every commit. Although it can be useful to test, or monitor, a remote environment such as the live or staging site, _this is not what this article is about_. This means we need some way to include dummy data into our codebase. We will do this by adding dummy data into a "starter database" committed to version control. (Be careful not to rely on this starter database to move configuration to the production site -- use configuration management for that -- we only want to store dummy _data_ in our starter database; all configuration should be in code.) In our example, our starter database will contain node/1 with some realistic dummy data. This is required because as part of our test we want to run accessibility checks agains `/node/1` and `/node/1/edit`.

A good practice during development would be that for new data types, say a new content type "sandwich", a new version of the starter database be created with, say, node/2 of type "sandwich", with realistic data in all its fields. This will allow us to add an accessibility test for /node/2, and /node/2/edit if we wish.

Tools
-----

**Don't forget, as per principle #1, above, you will never need to install anything other than Docker on your computer or CI server, so don't attempt to install these tools locally, they will run on Docker containers which will be built automatically for you.**

* **Pa11y**: There are dozens of tools to check for accessibility; in this article we've settled on Pa11y because it provides clear error reports; and allows the concept of a threshold above which the script fails.
* **Chromium**: In order to check a page for accessibility issues without actually having a browser open, a so-called headless browser is needed. Chromium is a fully functional browser which works on the command line and can be scripted. This works under the hood and you will have no need to install it or interact with it directly, it's just good to know it's there.
* **Puppeteer**: most accessibility tools, including Pa11y, are good at testing one page. Say, if you point Pa11y to `/node/1` or the home page, it will generate nice reports with thresholds. However if you point Pa11y to /user or `/node/1/edit` it will see those pages anonymously, which is not what we want to test. This is where Puppeteer, a browser scripting tool, comes into play. We will use Puppeteer later on to log into our site and save the markup of `/user` and `/node/1/edit` as `/dom-captures/user.html` and `/dom-captures/node-1-edit.html`, respectively, which will then allow Pa11y to access and test those paths anonymously.
* And of course, **Drupal 8**, although you could apply the technique in this article to any web technology, because our accessibility checks are run against the web pages just like an end user would see them; there is no interaction with Drupal.

Setup
-----

To follow along, you can install and start [Docker Desktop](https://www.docker.com/products/docker-desktop) and [download the Dcycle Drupal 8 starterkit](http://github.com/dcycle/starterkit-drupal8site).

    git clone https://github.com/dcycle/starterkit-drupal8site.git
    cd starterkit-drupal8site
    ./scripts/deploy.sh

You are also welcome to fork the project and link it to a free [CircleCI](http://circleci.com) account, in which case continuous integration tests should start running immediately on every commit.

A few minutes after running `./scripts/deploy.sh`, you should see a login link to a full Drupal installation on a random local port (for example http://0.0.0.0:32769) with some dummy data (`/node/1`). Deploying this site locally or on a CI server such as Circle CI is a one-step, one-dependency process.

In the rest of this article we will refer to this local environment as http://0.0.0.0:YOUR_PORT; always substitute your own port number (in our example 32769) for `YOUR_PORT`.

Introducing Pa11y
-----

We will use a Dockerized version of Pa11y, `dcycle/pa11y`, here is how it works against, say, amazon.com:

    docker run --rm dcycle/pa11y:1 https://amazon.com

No site that I know of has zero accessibility issues; so you'll see a bunch of issues in this format:

    • Error: This element's role is "presentation" but contains child elements with semantic meaning.
      ├── WCAG2AA.Principle1.Guideline1_3.1_3_1.F92,ARIA4
      ├── #navFooter > div:nth-child(2)
      └── <div class="navFooterVerticalColumn navAccessibility" role="presentation"><div class="navFooterVerticalRo...</div>

Running Pa11y against a local site
-----

Developers and continuous integration servers will need to run Pa11y against a local site. We would be tempted to run Pa11y on 0.0.0.0:YOUR_PORT, but that won't work because Pa11y is being run inside its own container and will not have access to the host machine. You could give it access, but that raises another issue: the port is not guaranteed to be the same at every run, which requires ugly logic to figure out the port. Ugh! Instead, we will attach Pa11y to the Docker network used by our Starter site, in this case called `starterkit_drupal8site_default` (you can use `docker network ls` to list networks). Because our docker-compose.yml file defines the Drupal container as having the name `drupal` and port 80 (the default port), we can now run:

    docker run --network starterkit_drupal8site_default \
      --rm dcycle/pa11y:1 http://drupal

This has some errors, just as we expected. Before doing anything else, type `echo $?`; this will give a non-zero code, meaning running this will make your continuous integration script fail. However, because we decided earlier that we will tolerate, for now, 6 errors on the home page, let's set a threshold of 6 (or however many errors you get -- there are 6 at the time of this writing) instead of the default zero:

    docker run --network starterkit_drupal8site_default \
      --rm dcycle/pa11y:1 http://drupal --threshold 6

If you run `echo $?` right after, you should get the "passing" exit code of zero. There, we've met our threshold, so we will not have a failure!

How about pages where you need to be logged in?
-----

The above solution breaks down, though, when you want to test http://drupal/node/1/edit. Although it will produce results, what we are actually checking against here is the "Access denied" page, not /node/1/edit when we are logged in. We will approach this in the following way:

* Set a random password for user 1;
* Use Puppeteer (see "Tools", above) to click around your local site with its dummy data, do whatever you want to, and, every step of the way, save the DOM (the document object model, or the current markup after it has been processed by Javascript) as a temporary flat file, named, say, http://drupal/dom-captures/user.html;
* Use Pa11y to test the temporary file we just created.

Putting it all together
-----

In our Drupal 8 Starterkit, we can test the entire process. Start by running the Puppeteer script:

    ./scripts/end-to-end-tests.sh

What does this look like?

* [Here is our end-to-end testing script](https://github.com/dcycle/starterkit-drupal8site/blob/master/scripts/end-to-end-tests.sh);
* [Here is our Puppeteer script](https://github.com/dcycle/starterkit-drupal8site/blob/master/tests/browser-tests/test01.js).

Astute readers have realized that using Puppeteer to click through the site to create our dom captures has the added benefit of confirming that our site functionality works as expected, which is why I called the script `end-to-end-tests.sh`.

To confirm this actually worked, you can visit, _in an incognito window_:

* http://0.0.0.0:PORT/dom-captures/user.html
* http://0.0.0.0:PORT/dom-captures/node-1-edit.html

Yes it _looks_ like you're logged in, but you are not: these are anonymous webpages which Pa11y can check.

So if this worked correctly (and it should, because we hav it [under continuous integration](https://circleci.com/gh/dcycle/starterkit-drupal8site/tree/master)), we can run our Pa11y tests agains all these pages:

    ./scripts/a11y-tests.sh
    echo $?

* [And here is what our accessibility testing script looks like](https://github.com/dcycle/starterkit-drupal8site/blob/master/scripts/a11y-tests.sh);

You will see the errors, but because the _number of errors_ is below our threshold, the _exit code_ will be zero, allowing our Continuous integration tests to pass.

Conclusion
-----

Making a site accessible is, in my opinion, akin to making a site secure: it is not something to add to a to-do list, but rather an approach including all site stakeholders. Neither is accessibility something which can be automated; it really is a team culture. However, approaches like the one outlined in this article, or whatever works in your organization, will give teams metrics to facilitate the integration of accessibility into their day-to-day operations.

<!-- lang: fr -->

Les tests d'accessibilité peuvent être automatisés jusqu'à un certain point, mais pas complètement; pour réussir, l'accessibilité doit être un état d'esprit partagé par les développeurs, les spécialistes de l'expérience utilisateur et de l'interface, les gens d'affaires et les autres parties prenantes. Dans cet article, nous tenterons d'exécuter des tests et de produire des métriques utiles, qui peuvent aider des équipes déjà engagées à produire des sites web plus accessibles.

Prémisse
-----

Disons que votre équipe développe un site Drupal 8 et que vous avez décidé de réduire ses problèmes d'accessibilité de 50 % en six mois.

Dans cet article, nous verrons un sous-ensemble de problèmes d'accessibilité qui peuvent être vérifiés automatiquement -- le contraste des couleurs, l'emplacement des balises et les attributs HTML, par exemple. De plus, nous ne testerons que le code lui-même avec des données factices, et non des données ou un environnement de production. Par conséquent, si vous utilisez l'approche décrite dans cet article, il est préférable de le faire dans une approche globale qui comprend la formation des parties prenantes ainsi que la surveillance automatisée et manuelle des environnements de production, ce qui dépasse le cadre de cet article.

Approche
-----

Votre équipe est probablement perpétuellement « trop occupée » pour corriger les problèmes d'accessibilité, et donc trop occupée pour lire et traiter des rapports contenant des dizaines, peut-être des centaines, de problèmes d'accessibilité sur des milliers de pages.

Au lieu de nous attendre à ce que les équipes traitent des rapports d'accessibilité, nous utiliserons une approche par **seuil** :

D'abord, **déterminez une norme** vers laquelle vous aimeriez tendre; par exemple, WCAG 2.0 AA est plus stricte que WCAG 2.0 A (mais si vous travaillez sur un site web du gouvernement américain, WCAG 2 AA est exigée par l'Americans with Disabilities Act). Soyez réaliste quant à l'effort que votre équipe est prête à déployer.

Ensuite (nous verrons plus loin comment faire), **déterminez quelles pages** vous aimeriez tester : peut-être un article, une page d'événement, la page d'accueil, peut-être une page interne pour les utilisateurs connectés.

Dans cet article, pour garder les choses simples, nous testerons :

* la page d'accueil;
* une page interne publique, /node/1;
* la page /user pour les utilisateurs connectés;
* le formulaire de modification de nœud à /node/1/edit (pour les utilisateurs connectés, évidemment).

En exécutant des vérifications d'accessibilité sur chacune des pages ci-dessus, nous obtiendrons notre **seuil de référence**, le nombre actuel d'erreurs, par exemple :

* 6 pour la page d'accueil
* 6 pour /node/1
* 10 pour /user
* 10 pour /node/1/edit

Nous ferons ensuite échouer nos tests s'il y a plus d'erreurs sur une page donnée que ce que nous permettons. Le test devrait d'abord réussir, et cette approche atteint plusieurs objectifs :

* D'abord, avoir une idée de l'état de votre site : y a-t-il 10 erreurs d'accessibilité sur la page d'accueil, ou 1000?
* Échouer immédiatement si un développeur ouvre une pull request où le nombre d'erreurs d'accessibilité dépasse le seuil pour une page donnée. Par exemple, si un widget ajouté à la page /user fait passer le nombre d'erreurs d'accessibilité à 12 (dans cet exemple), nous devrions voir un échec dans notre infrastructure d'intégration continue parce que `12 >= 10`.
* Fournir à votre équipe les outils pour **réduire le seuil avec le temps**. Concrètement, une discussion avec toutes les parties prenantes peut avoir lieu une fois les métriques initiales en place; on pourrait décider de réduire de 50 % les seuils de chaque page en 6 mois. Cela permet à votre équipe technique de justifier la priorité accordée au temps consacré aux correctifs d'accessibilité par rapport à d'autres tâches que les parties prenantes sans handicap considèrent comme ayant une valeur d'affaires plus directe.

Principes
-----

### Principe no 1 : Docker pour tout

Comme nous voulons exécuter des tests sur un serveur d'intégration continue, nous voulons éviter les dépendances. Plus précisément, nous voulons un système qui ne nous oblige pas à installer des versions précises de MySQL, de PHP, de navigateurs sans interface graphique, de vérificateurs d'accessibilité, etc. Toutes nos dépendances seront intégrées à notre projet avec Docker et Docker Compose. Ainsi, tout ce que vous devez installer pour exécuter votre projet et en tester l'accessibilité (et même faire d'autres tests) est Docker, qui dans la plupart des cas comprend Docker Compose.

### Principe no 2 : une base de données de départ

Dans notre configuration d'intégration continue, nous testerons notre code à chaque commit. Bien qu'il puisse être utile de tester, ou de surveiller, un environnement distant comme le site de production ou de préproduction, _ce n'est pas le sujet de cet article_. Cela signifie que nous avons besoin d'un moyen d'inclure des données factices dans notre code. Nous le ferons en ajoutant des données factices à une « base de données de départ » versionnée. (Prenez garde de ne pas compter sur cette base de données de départ pour transférer de la configuration vers le site de production -- utilisez la gestion de configuration pour cela -- nous ne voulons stocker que des _données_ factices dans notre base de données de départ; toute la configuration devrait être dans le code.) Dans notre exemple, notre base de données de départ contiendra node/1 avec des données factices réalistes. C'est nécessaire parce que, dans notre test, nous voulons exécuter des vérifications d'accessibilité sur `/node/1` et `/node/1/edit`.

Une bonne pratique pendant le développement serait que, pour de nouveaux types de données, disons un nouveau type de contenu « sandwich », une nouvelle version de la base de données de départ soit créée avec, disons, node/2 de type « sandwich », avec des données réalistes dans tous ses champs. Cela nous permettra d'ajouter un test d'accessibilité pour /node/2, et /node/2/edit si nous le voulons.

Outils
-----

**N'oubliez pas que, selon le principe no 1, ci-dessus, vous n'aurez jamais besoin d'installer autre chose que Docker sur votre ordinateur ou votre serveur de CI; ne tentez donc pas d'installer ces outils localement, ils s'exécuteront dans des conteneurs Docker construits automatiquement pour vous.**

* **Pa11y** : il existe des dizaines d'outils pour vérifier l'accessibilité; dans cet article, nous avons choisi Pa11y parce qu'il fournit des rapports d'erreurs clairs et permet de définir un seuil au-dessus duquel le script échoue.
* **Chromium** : pour vérifier les problèmes d'accessibilité d'une page sans réellement ouvrir un navigateur, il faut un navigateur dit sans interface graphique (headless). Chromium est un navigateur entièrement fonctionnel qui fonctionne en ligne de commande et peut être scripté. Il fonctionne en coulisse, et vous n'aurez pas besoin de l'installer ni d'interagir directement avec lui; il est simplement bon de savoir qu'il est là.
* **Puppeteer** : la plupart des outils d'accessibilité, dont Pa11y, sont bons pour tester une page. Si vous dirigez Pa11y vers `/node/1` ou la page d'accueil, il générera de beaux rapports avec des seuils. Cependant, si vous dirigez Pa11y vers /user ou `/node/1/edit`, il verra ces pages de façon anonyme, ce qui n'est pas ce que nous voulons tester. C'est là qu'intervient Puppeteer, un outil de script pour navigateur. Nous utiliserons Puppeteer plus loin pour nous connecter à notre site et enregistrer le balisage de `/user` et de `/node/1/edit` dans `/dom-captures/user.html` et `/dom-captures/node-1-edit.html`, respectivement, ce qui permettra ensuite à Pa11y d'accéder à ces chemins et de les tester de façon anonyme.
* Et bien sûr, **Drupal 8**, bien que vous puissiez appliquer la technique de cet article à n'importe quelle technologie web, parce que nos vérifications d'accessibilité sont exécutées sur les pages web telles qu'un utilisateur final les verrait; il n'y a aucune interaction avec Drupal.

Mise en place
-----

Pour suivre, vous pouvez installer et démarrer [Docker Desktop](https://www.docker.com/products/docker-desktop) et [télécharger le starterkit Drupal 8 de Dcycle](http://github.com/dcycle/starterkit-drupal8site).

    git clone https://github.com/dcycle/starterkit-drupal8site.git
    cd starterkit-drupal8site
    ./scripts/deploy.sh

Vous pouvez aussi faire un fork du projet et le lier à un compte [CircleCI](http://circleci.com) gratuit, auquel cas les tests d'intégration continue devraient commencer à s'exécuter immédiatement à chaque commit.

Quelques minutes après avoir exécuté `./scripts/deploy.sh`, vous devriez voir un lien de connexion à une installation Drupal complète sur un port local aléatoire (par exemple http://0.0.0.0:32769) avec quelques données factices (`/node/1`). Déployer ce site localement ou sur un serveur de CI comme Circle CI est un processus à une seule étape et une seule dépendance.

Dans le reste de cet article, nous désignerons cet environnement local par http://0.0.0.0:YOUR_PORT; remplacez toujours `YOUR_PORT` par votre propre numéro de port (dans notre exemple, 32769).

Présentation de Pa11y
-----

Nous utiliserons une version Docker de Pa11y, `dcycle/pa11y`; voici comment elle fonctionne avec, disons, amazon.com :

    docker run --rm dcycle/pa11y:1 https://amazon.com

Aucun site que je connaisse n'a zéro problème d'accessibilité; vous verrez donc un tas de problèmes dans ce format :

    • Error: This element's role is "presentation" but contains child elements with semantic meaning.
      ├── WCAG2AA.Principle1.Guideline1_3.1_3_1.F92,ARIA4
      ├── #navFooter > div:nth-child(2)
      └── <div class="navFooterVerticalColumn navAccessibility" role="presentation"><div class="navFooterVerticalRo...</div>

Exécuter Pa11y sur un site local
-----

Les développeurs et les serveurs d'intégration continue devront exécuter Pa11y sur un site local. Nous serions tentés d'exécuter Pa11y sur 0.0.0.0:YOUR_PORT, mais cela ne fonctionnera pas parce que Pa11y s'exécute dans son propre conteneur et n'aura pas accès à la machine hôte. Vous pourriez lui donner accès, mais cela soulève un autre problème : il n'est pas garanti que le port soit le même à chaque exécution, ce qui exige une logique peu élégante pour déterminer le port. Beurk! À la place, nous attacherons Pa11y au réseau Docker utilisé par notre site de départ, dans ce cas nommé `starterkit_drupal8site_default` (vous pouvez utiliser `docker network ls` pour lister les réseaux). Comme notre fichier docker-compose.yml définit le conteneur Drupal avec le nom `drupal` et le port 80 (le port par défaut), nous pouvons maintenant exécuter :

    docker run --network starterkit_drupal8site_default \
      --rm dcycle/pa11y:1 http://drupal

Il y a des erreurs, comme nous nous y attendions. Avant toute autre chose, tapez `echo $?`; cela donnera un code différent de zéro, ce qui signifie que cette commande fera échouer votre script d'intégration continue. Cependant, comme nous avons décidé plus tôt de tolérer, pour l'instant, 6 erreurs sur la page d'accueil, fixons un seuil de 6 (ou le nombre d'erreurs que vous obtenez -- il y en a 6 au moment d'écrire ces lignes) au lieu du zéro par défaut :

    docker run --network starterkit_drupal8site_default \
      --rm dcycle/pa11y:1 http://drupal --threshold 6

Si vous exécutez `echo $?` tout de suite après, vous devriez obtenir le code de sortie « réussi » de zéro. Voilà, nous avons respecté notre seuil, il n'y aura donc pas d'échec!

Et les pages où il faut être connecté?
-----

La solution ci-dessus ne tient plus, toutefois, lorsque vous voulez tester http://drupal/node/1/edit. Bien qu'elle produise des résultats, ce que nous vérifions réellement est la page « Access denied », et non /node/1/edit lorsque nous sommes connectés. Nous aborderons cela de la façon suivante :

* Définir un mot de passe aléatoire pour l'utilisateur 1;
* Utiliser Puppeteer (voir « Outils », plus haut) pour cliquer dans votre site local avec ses données factices, faire tout ce que vous voulez et, à chaque étape, enregistrer le DOM (le modèle objet du document, ou le balisage actuel après son traitement par Javascript) dans un fichier plat temporaire nommé, disons, http://drupal/dom-captures/user.html;
* Utiliser Pa11y pour tester le fichier temporaire que nous venons de créer.

Tout mettre ensemble
-----

Dans notre Starterkit Drupal 8, nous pouvons tester tout le processus. Commencez par exécuter le script Puppeteer :

    ./scripts/end-to-end-tests.sh

À quoi cela ressemble-t-il?

* [Voici notre script de test de bout en bout](https://github.com/dcycle/starterkit-drupal8site/blob/master/scripts/end-to-end-tests.sh);
* [Voici notre script Puppeteer](https://github.com/dcycle/starterkit-drupal8site/blob/master/tests/browser-tests/test01.js).

Les lecteurs perspicaces auront compris que l'utilisation de Puppeteer pour cliquer dans le site et créer nos captures du dom a l'avantage supplémentaire de confirmer que les fonctionnalités de notre site fonctionnent comme prévu; c'est pourquoi j'ai nommé le script `end-to-end-tests.sh`.

Pour confirmer que cela a réellement fonctionné, vous pouvez visiter, _dans une fenêtre de navigation privée_ :

* http://0.0.0.0:PORT/dom-captures/user.html
* http://0.0.0.0:PORT/dom-captures/node-1-edit.html

Oui, vous avez _l'air_ d'être connecté, mais vous ne l'êtes pas : ce sont des pages web anonymes que Pa11y peut vérifier.

Donc, si cela a bien fonctionné (et cela devrait, puisque nous l'avons [sous intégration continue](https://circleci.com/gh/dcycle/starterkit-drupal8site/tree/master)), nous pouvons exécuter nos tests Pa11y sur toutes ces pages :

    ./scripts/a11y-tests.sh
    echo $?

* [Et voici à quoi ressemble notre script de test d'accessibilité](https://github.com/dcycle/starterkit-drupal8site/blob/master/scripts/a11y-tests.sh);

Vous verrez les erreurs, mais comme le _nombre d'erreurs_ est inférieur à notre seuil, le _code de sortie_ sera zéro, ce qui permettra à nos tests d'intégration continue de réussir.

Conclusion
-----

Rendre un site accessible s'apparente, à mon avis, à rendre un site sécuritaire : ce n'est pas quelque chose à ajouter à une liste de tâches, mais plutôt une approche qui inclut toutes les parties prenantes du site. L'accessibilité n'est pas non plus quelque chose qui peut être automatisé; c'est vraiment une culture d'équipe. Cependant, des approches comme celle décrite dans cet article, ou toute approche qui fonctionne dans votre organisation, donneront aux équipes des métriques pour faciliter l'intégration de l'accessibilité à leurs activités quotidiennes.
