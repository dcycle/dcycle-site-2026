---
title: "Ddev, Drupal and Playwright"
translated_title: "Ddev, Drupal et Playwright"
date: 2026-04-23T00:00:00.003Z
id: 2026-04-23
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2026-04-23/ddev-drupal-playwright/
redirect_from:
  - /blog/2026-04-23/
  - /node/2026-04-23/
---

<!-- lang: en -->

This article will show how to integrate:

* [Drupal](https://www.drupal.org), a web platform
* [Ddev](https://ddev.com), a tool for local development, based on [Docker](https://www.docker.com)
* [Playwright](https://playwright.dev), a testing tool

Our goal
-----

Our goal is to ingrate automating end-to-end testing via to our web project. By that we mean:

* Developers should be able to define tests along with new functionality
* Teams should be able to set up continuous integration to run tests automatically, and pass or fail
* Tests should take less than fifteen minutes to run (or else teams tend to ignore them)

Accompanying git repo
-----

See <https://github.com/dcycle/starterkit-drupal-ddev/>.

An example
-----

* (1) We have a codebase for a blog website.
* (2) The client requests a new feature: "Anonymous users should see all published blog posts, by reverse published date, on the home page; administrators should see all articles, whether published or unpublished, there should be 5 articles per page."
* (3) Developer implements the feature along with a test, a new branch
* (4) The continuous integration server runs the tests on the new branch. If the tests pass, you are done; if the tests fail, back to step 3.

Prerequisites
-----

You will need a solid internet connection capable of downloading gigabytes of data (for example don't do this on an overnight ferry, as I learned the hard way). A VPN is also recommended if you are using public internet as some providers might block some of the necessary traffic.

Have a basic understanding of

* git
* the command line
* containers and Docker
* Drupal development
* The [Drush](https://www.drush.org/) command line tool

Additionnally, you will need to have ddev installed and at the latest available version:

Follow the [Ddev installation instructions](https://docs.ddev.com/en/stable/users/install/), after which you should be able to run:

    ddev -v

The version shown should be the [latest version on the GitHub repo](https://github.com/ddev/ddev/releases).

You should see something like:

    > ddev -v
    ddev version v1.25.1

But with the latest available version instead of 1.25.1.

*Not using the latest version of Ddev will probably cause all kinds of problems.*

Initial setup
-----

### Step 1: create a new Drupal project

Many teams will already have existing Drupal projects; if you'd like to follow along and understand the basic concepts, you might want to create a new project:

    mkdir /path/to/myproject
    cd /path/to/myproject
    ddev config --project-type drupal --docroot web

This creates a directory /path/to/myproject/.ddev which contains information about which containers are necessary to run your project, as well as other information about your project.

### Step 2: start your ddev containers

    cd /path/to/myproject
    ddev start

This uses the information in /path/to/myproject/.ddev to download the appropriate Docker images (such as the webserver and database server) and run your project.

See the "Troubleshooting" section if you are having issues.

### Step 3: install Drupal

    cd /path/to/myproject
    ddev composer create-project drupal/recommended-project

This fetches the Drupal source code and dependencies.

### Step 4: install Drush

    cd /path/to/myproject
    ddev composer require --dev drush/drush

This fetches the [Drush](https://www.drush.org/) command line tool for Drupal.

### Step 5: create your Drupal database

This creates a brand new Drupal installation. (See also "Using different databases", below.)

    cd /path/to/myproject
    ddev drush site:install -y

### Step 6: view your site locally

    cd /path/to/myproject
    ddev describe

You should see something like:

    https://myproject.ddev.site

Make sure you can see a Drupal site at that address with https enabled (although the certificate might be invalid). If not, or if you would like to have a valid certificate, follow the instructions to [configure browsers for ddev](https://docs.ddev.com/en/stable/users/install/configuring-browsers/).

Let's commit to git
-----

First, we need to determine what should not get committed to git by creating a file called /path/to/myproject/.gitignore.

Your team might have its own policies about what to ignore, but typically your /path/to/myproject/.gitignore file might contain:

    # Created by composr
    vendor
    # Created by composr
    web/core
    # Environment-specific
    web/sites/default/settings.php
    # Environment-specific
    web/sites/default/files
    # Created by composr
    web/modules/contrib
    # Created by composr
    web/themes/contrib
    # mac OS-specific
    .DS_Store
    # Anything else we don't want to commit can go in a
    # do-not-commit folder
    do-not-commit

Now you can create your first commit:

    git init
    git add .
    git commit -am 'Initial commit'

You can test what it's like to fetch a brand new version of your project by removing ignored files:

    git clean -dfX

At this point, your website will stop working until you install everything again:

    cd /path/to/myproject
    ddev start
    ddev composer install
    ddev drush site:install -y

See also "Using different databases", below.

Our first test
-----

Our first test should be as simple as possible, and should serve the purpose of making sure the site is deployed and that the testing system works.

In our case, we'll make sure the words "Log in" appear on the home page of our site.

### Step 1: install Lullabot ddev-playwright

We will use [Lullabot ddev-playwright](https://github.com/Lullabot/ddev-playwright) to integrate Playwright tests into ddev.

    cd /path/to/myproject
    ddev add-on get Lullabot/ddev-playwright
    mkdir -p test/playwright
    ddev exec -d /var/www/html/test/playwright npm init playwright@latest

It will now ask you a bunch of questions. Let's use the defaults everywhere for this project. This will download some browsers such as Firefox and Chrome used for testing.

This next step installs Playwright:

    ddev install-playwright

If you are getting the error "sury.org signatures were invalid", see "Troubleshooting", below.

    git add .
    git commit -am 'Added Lullabot/ddev-playwright'

### Step 2: run the tests that ship with Lullabot/ddev-playwright

    ddev test

If all went well, this should give you a message to the effect that all tests passed.

The tests are in the /path/to/myproject/test/playwright/tests directory and all relate to the https://playwright.dev/ domain, so they are not testing our Drupal site yet.

/path/to/myproject/test/playwright/tests/example.spec.ts is just an example, so you can delete it if it works; in the next step we will create our own test.

### Step 3: create a test making sure the words "Log in" appear

Create a file /path/to/myproject/test/playwright/tests/login.spec.ts with the following content:

    import { test, expect } from '@playwright/test';

    test.use({
      ignoreHTTPSErrors: true,
    });

    test('home page has "Log in"', async ({ page }) => {
      await page.goto('https://myproject.ddev.site');
      await expect(page.locator('text=Log in')).toBeVisible();
    });

Run:

    ddev test

And confirm all is working locally, then commit everything:

    git add .
    git commit -am 'Added our test'

Continuous integration (CI)
-----

Whether you are using GitLab Actions, GitHub Actions, CircleCI, Jenkins or other CI tools, the concepts are the same, although the implementation will be different.

If this example we will use GitHub Actions.

The idea is for our test to be run every time we push any commit on any branch to our remote reposity, and to get feedback on whether a specific commit passes or fails.

A CI environment generally starts with a clean slate: just your code and some instructions on what to do with it. Specifically, it will not have a database set up or any composer dependencies installed.

## Step 1: have a script to deploy our site

Before running tests, CI must be able to locally deploy our site. To do that, let's create a script in /path/to/myproject/scripts/deploy.sh:

    #!/bin/bash
    ddev start
    ddev composer install
    ddev drush site:install -y
    ddev describe

For now this will create a brand new database, which we will eventually want to change (see "Using different databases" later on in this article).

## Step 2: tell GitHub actions how to run our tests

We also need to tell GitHub actions how to run our tests. For that we will create a file called /path/to/myproject/.github/workflows/test.yml:

    on: [push, pull_request]

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          # Checkout the code
          - uses: actions/checkout@v5
          # Use https://github.com/ddev/github-action-setup-ddev
          # to set up Ddev on GitHub Actions.
          - name: Setup DDEV
            uses: ddev/github-action-setup-ddev@v1
          # Run our deploy script, which starts Ddev and installs Drupal
          - run: ./scripts/deploy.sh
          # Install playwright and browsers
          - run: ddev install-playwright
          # Run our tests
          - run: ddev playwright test

This file tells GitHub actions to perform a series of steps every time we push a commit or create a pull request, and they are described in the comments or are self-explanatory.

*It is important that your GitHub repo be named exactly as your local directory, in this example "myproject", otherwise our test will not be able to find the site at https://myproject.ddev.site.*

## Step 3: run the test on GitHub

Commit the above and push the whole thing to GitHub:

    git add .
    git commit -am 'Added CI configuration'
    git push

Now, on the GitHub interface, in the actions tab, you should see that the test is running. If all goes well, you should see that the test passed.

In our example the test took about 5 minutes, which is within the 15 minutes threshold that we set as a goal.

If it fails, happy debugging!

Using different databases
-----

Until now, our pipeline is the following:

* install the code via composer
* install a brand new database using `ddev drush site:install -y`
* test that (brand new) site

However, our concept of a website is not a brand new Drupal site; rather, it is a combination of:

* code
* configuration (for example: module x should be active)
* the database (which can be upated with the latest configuration; and which also has content such as nodes and users)

Our feature defined in "An example", above, contains all three:

* the code is Drupal itself and views, or perhaps some custom code.
* the configuration is the blog content type and the views definition
* the database contains the blog posts themselves, some of which are published and others not

Our test needs all of the above to run.

We have three options to get there:

* Option 1: use a production database
* Option 2: rebuild the site from scratch for the test
* Option 3: include a stripped-down version of a database in git

All options are viable and can be useful for different teams. We will use Option 3 but here are the pros and cons of each:

### Option 1: use a production database

*Pros*:

* Our testing environment resembles production.

*Cons*:

* We need a safe mechanism for developers and a CI environment to fetch the production database.
* The state of the production database is not version-controlled and can change at any time.
* Our code is not very useful without access to an external non-version-controlled database; the code is not self-contained.

### Option 2: rebuild the site from scratch for the test

*Pros*:

* Our code is self-contained and can be tested without any external resource.

*Cons*:

* It can be hard to set up the system for testing, requiring multiple steps, and creating content and users before our test can be run.
* Slow

### Option 3: include a stripped-down version of a database in git

*Pros*:

* Our code is self-contained and can be tested without any external resource.
* Importing a database contained within git is fast

*Cons*:

* The database file can become large and unwieldy, and may need to be updated regularly to reflect changes in the code.

Keeping a stripped-down minimal starter database in git
-----

Because our code will change over time, we need an easy method to export our database from our codebase to our git repo.

Let's create a script to do that:

    mkdir -p ./scripts
    touch ./scripts/export-data.sh
    chmod +x ./scripts/export-data.sh

Here is a possible implementation of ./scripts/export-data.sh:

    #!/bin/bash
    rm -rf ./starter-data
    mkdir -p ./starter-data
    ddev drush sql:dump \
      --skip-tables-list=cache,cache_*,watchdog,search_index \
      --structure-tables-list=cache,cache_*,watchdog,search_index \
      >> ./starter-data/initial.sql
    docker cp ddev-starterkit-drupal-ddev-web:/var/www/html/web/sites/default/files ./starter-data/files
    # Get rid of stuff we don't want in our starter data
    rm -rf ./starter-data/files/.htaccess
    rm -rf ./starter-data/files/css
    rm -rf ./starter-data/files/js
    rm -rf ./starter-data/files/php
    rm -rf ./starter-data/files/styles
    rm -rf ./starter-data/files/sync

Let's go ahead and run that:

    ./scripts/export-data.sh

This is meant for developers who want to update the starter database. In theory, you don't need to do it that often, because most of the changes to the database will be configuration changes, which can be exported and imported via the Drupal configuration management system, and not content changes, which are what we are exporting here.

However, let's say you want to test a system which requires there to be blog posts in the database, you could use this script.

Modifying our deploy script to use the starter database, not create a new database
-----

./scripts/deploy.sh currently has this line:

    ddev drush site:install -y

Let's change that to use our starter database.

    ddev drush site:install minimal -y
    ddev drush sqlc < ./starter-data/initial.sql

Now let's deploy again:

    ./scripts/deploy.sh

At this point your site should be up and running with the content from your starter database.

Coding part of our example feature, and its test
-----

In "An example", above, we defined our feature as "Anonymous users should see all published blog posts, by reverse published date, on the home page; administrators should see all articles, whether published or unpublished, there should be 5 articles per page."

OK, so let's code this:

### Step 1: write a failing test

In good "test-driven-development" fashion, we will start by writing the test before writing the code: add a file called ./test/playwright/tests/article-list.spec.ts:

    import { test, expect } from '@playwright/test';

    test.use({
      ignoreHTTPSErrors: true,
    });

    test('Anonymous users see 5 latest published articles.', async ({ page }) => {
      await page.goto('https://starterkit-drupal-ddev.ddev.site');
      // Article 7 is unpublished, so it should not be visible to anonymous
      // users.
      await expect(page.locator('text=ArticleSeven')).toHaveCount(0);
      await expect(page.locator('text=ArticleSix')).toBeVisible();
      await expect(page.locator('text=ArticleTwo')).toBeVisible();
      // Only five articles per page, so article one should not be visible.
      await expect(page.locator('text=ArticleOne')).toHaveCount(0);
    });

Now let's run our test and make sure it fails:

    ddev playwright test

You might want to commit this on a new branch and push it to your CI server, making sure the branch fails there too.

### Step 2: creating the configuration and content for your feature

Start by adding 7 articles in order of creation date, with the following published status:

* ArticleOne (published)
* ArticleTwo (published)
* ArticleThree (published)
* ArticleFour (published)
* ArticleFive (published)
* ArticleSix (published)
* ArticleSeven (unpublished)

### Step 3: update our starter database with this mock content

    ./scripts/export-data.sh

### Step 4: implement the feature

This example is meant to be simple, so we will implement it with the Drupal core "views" module:

* Modify /admin/structure/views/view/frontpage/edit/page_1
* Remove the published filter and put the "Published or admin" instead
* Make sure we show 5 items per page

### Step 5: start using config management

You can store your config anywhere you like, but for this example we will store in in ./web/config, which, on your container, is the /var/www/html/web/config directory.

Let's create a script called ./scripts/export-config.sh:

    touch ./scripts/export-config.sh
    chmod +x ./scripts/export-config.sh

    #!/bin/bash
    mkdir -p ./web/config
    ddev drush config:export --destination=/var/www/html/web/config

We also need to import our config in our deploy script, so let's modify ./scripts/deploy.sh and add the following line to it, just after we import our database:

    ddev drush config:import -y --source=/var/www/html/web/config

### Step 6: confirm everything works for anonymous users

    ddev playwright test
    git add .
    git commit -am 'Anonymous users see the latest 5 published articles'

### Step 7: make sure our GitHub action passes

Pushing this now to GitHub, your GitHub action should pass. If not, happy debugging!

How does our test log in as an administrator?
-----

We could put a password like "admin" in our starter database, then have our test log in with that password. This poses the following security threat: Let's say we use the starter database to deploy a staging environment, and that staging environment is accessible from the internet. Then anyone could log in as administrator on that staging environment with the password "admin", which is not good. Even if the password is more complex, it is still against best practices to have it in our codebase.

So instead of running our tests like this:

    ddev playwright test

Let's create a new file which will modify the admin user's password just before running the tests, and then run the tests with that password:

    touch ./scripts/playwright-test.sh
    chmod +x ./scripts/playwright-test.sh

In that file:

    #!/bin/bash
    # Get a random password
    PASSWORD=$(openssl rand -base64 12)
    ddev drush upwd admin $PASSWORD
    # https://github.com/Lullabot/ddev-playwright/issues/77
    ddev exec -s web /bin/bash -c "export ADMIN_PASSWORD=$PASSWORD && cd test/playwright && yarn && yarn playwright test"

Finally, in .github/workflows/test.yml, replace:

    - run: ddev playwright test

with:

    - run: ./scripts/playwright-test.sh

Now let's modify ./test/playwright/tests/article-list.spec.ts and add this to it:

    test('Admins users see 5 latest articles, whether they are published or not.', async ({ page }) => {
      await page.goto('https://starterkit-drupal-ddev.ddev.site/user/login');
      await page.fill('input[name="name"]', 'admin');
      console.log('Using the password from the environment variable ADMIN_PASSWORD: ' + process.env.ADMIN_PASSWORD);
      await page.fill('input[name="pass"]', process.env.ADMIN_PASSWORD!);
      await page.click('input.form-submit');
      await page.click('text=Home');
      // Article 7 is unpublished, so it should not be visible to anonymous
      // users.
      // In admin mode there might be several items with the text ArticleSeven,
      // for example, which Playwright does not like. So we'll target instead
      // the link to the article, which is unique.
      await expect(page.locator('h2 a[href="/node/7"]')).toBeVisible();
      await expect(page.locator('h2 a[href="/node/6"]')).toBeVisible();
    });

Update your .gitignore, commit and push:

    echo "node_modules" >> .gitignore
    echo "yarn.lock" >> .gitignore
    git add .
    git commit -am 'Admins users see the latest 5 articles, whether they are published or not.'

Conclusion
-----

We have seen one approach to integrating Ddev, Drupal and Playwright, and how to set up a continuous integration pipeline to run our tests on GitHub actions. We have also seen how to keep a starter database in git, and how to use it in our deploy script.

The full code accompanying this blog post is at <https://github.com/dcycle/starterkit-drupal-ddev/>.

Troubleshooting
-----

### failed to CreateOrResumeMutagenSync on Mutagen sync

*First, make sure you are on the latest version of Ddev*.

[Mutagen](https://ddev.com/blog/mutagen-functionality-issues-debugging/) is a performance tool which excludes certain files from synchronization. It is designed to be transparent, but can sometimes cause issues. If you are getting this problem, try running:

    ddev mutagen reset
    ddev start

If this is still causing issues, you can can disable mutagen:

    ddev mutagen reset
    ddev config --performance-mode=none
    ddev start

Although I have found that to cause major performance issues. If you have done that and want to revert, you can run:

    ddev config --performance-mode=mutagen

to have a more verbose view of what is going on.

### sury.org signatures were invalid

This can happen during the "ddev install-playwright" step (see above).

https://github.com/Lullabot/ddev-playwright/issues/75

### Building project images takes forever

This can happen if you run `ddev install-playwright` in one terminal window, and `ddev start` in another terminal window at the same time. The solution is to run `ddev install-playwright` and wait for it to finish before running `ddev start`.

If `ddev start` still takes forever, you can run:

    ddev debug rebuild

In my case a slow internet connection was causing issues.

But the system also sometimes downloads all browsers even if they should theoretically have also been downloaded, not sure why.

See <https://github.com/ddev/ddev/issues/782> for fore info.

### Disk space warnings

`Your Docker install has only 2179480 available disk space, less than 5000000 warning level` or `no space left on device`.

If you get this, try:

   docker system prune

I have to do this regularly to avoid issues.

Resources
-----

* [Ddev installation instructions](https://docs.ddev.com/en/stable/users/install/)
* [Install Drupal Locally with DDEV for Drupal 7, 8, 9, 10, and 11, Drupalize Me; June 3, 2025](https://drupalize.me/tutorial/install-drupal-locally-ddev)
* [Lullabot ddev-playwright](https://github.com/Lullabot/ddev-playwright)

<!-- lang: fr -->

Cet article montre comment intégrer :

* [Drupal](https://www.drupal.org), une plateforme web
* [Ddev](https://ddev.com), un outil de développement local basé sur [Docker](https://www.docker.com)
* [Playwright](https://playwright.dev), un outil de test

Notre objectif
-----

Notre objectif est d'intégrer des tests automatisés de bout en bout à notre projet web. Nous entendons par là que :

* Les développeurs devraient pouvoir définir des tests en même temps que les nouvelles fonctionnalités
* Les équipes devraient pouvoir mettre en place l'intégration continue pour exécuter les tests automatiquement, avec un résultat de réussite ou d'échec
* Les tests devraient prendre moins de quinze minutes (sinon, les équipes ont tendance à les ignorer)

Dépôt git d'accompagnement
-----

Voir <https://github.com/dcycle/starterkit-drupal-ddev/>.

Un exemple
-----

* (1) Nous avons le code d'un site de blogue.
* (2) Le client demande une nouvelle fonctionnalité : « Les utilisateurs anonymes devraient voir tous les articles de blogue publiés, en ordre inverse de date de publication, sur la page d'accueil; les administrateurs devraient voir tous les articles, publiés ou non; il devrait y avoir 5 articles par page. »
* (3) Un développeur implémente la fonctionnalité, accompagnée d'un test, sur une nouvelle branche
* (4) Le serveur d'intégration continue exécute les tests sur la nouvelle branche. Si les tests réussissent, vous avez terminé; s'ils échouent, retour à l'étape 3.

Prérequis
-----

Vous aurez besoin d'une connexion internet solide, capable de télécharger des gigaoctets de données (par exemple, ne faites pas ceci sur un traversier de nuit, comme je l'ai appris à mes dépens). Un VPN est aussi recommandé si vous utilisez un réseau public, car certains fournisseurs peuvent bloquer une partie du trafic nécessaire.

Ayez une compréhension de base de

* git
* la ligne de commande
* les conteneurs et Docker
* le développement Drupal
* l'outil en ligne de commande [Drush](https://www.drush.org/)

De plus, ddev doit être installé, dans sa plus récente version disponible :

Suivez les [instructions d'installation de Ddev](https://docs.ddev.com/en/stable/users/install/), après quoi vous devriez pouvoir exécuter :

    ddev -v

La version affichée devrait être la [dernière version du dépôt GitHub](https://github.com/ddev/ddev/releases).

Vous devriez voir quelque chose comme :

    > ddev -v
    ddev version v1.25.1

Mais avec la dernière version disponible au lieu de 1.25.1.

*Ne pas utiliser la dernière version de Ddev causera probablement toutes sortes de problèmes.*

Configuration initiale
-----

### Étape 1 : créer un nouveau projet Drupal

Beaucoup d'équipes ont déjà des projets Drupal existants; si vous voulez suivre et comprendre les concepts de base, vous pouvez créer un nouveau projet :

    mkdir /path/to/myproject
    cd /path/to/myproject
    ddev config --project-type drupal --docroot web

Ceci crée un répertoire /path/to/myproject/.ddev qui contient de l'information sur les conteneurs nécessaires pour faire rouler votre projet, ainsi que d'autres renseignements sur votre projet.

### Étape 2 : démarrer vos conteneurs ddev

    cd /path/to/myproject
    ddev start

Cette commande utilise l'information dans /path/to/myproject/.ddev pour télécharger les images Docker appropriées (comme le serveur web et le serveur de base de données) et faire rouler votre projet.

Consultez la section « Dépannage » si vous avez des problèmes.

### Étape 3 : installer Drupal

    cd /path/to/myproject
    ddev composer create-project drupal/recommended-project

Ceci récupère le code source de Drupal et ses dépendances.

### Étape 4 : installer Drush

    cd /path/to/myproject
    ddev composer require --dev drush/drush

Ceci récupère l'outil en ligne de commande [Drush](https://www.drush.org/) pour Drupal.

### Étape 5 : créer votre base de données Drupal

Ceci crée une toute nouvelle installation de Drupal. (Voir aussi « Utiliser différentes bases de données », plus bas.)

    cd /path/to/myproject
    ddev drush site:install -y

### Étape 6 : voir votre site localement

    cd /path/to/myproject
    ddev describe

Vous devriez voir quelque chose comme :

    https://myproject.ddev.site

Assurez-vous de voir un site Drupal à cette adresse avec https activé (même si le certificat peut être invalide). Sinon, ou si vous voulez un certificat valide, suivez les instructions pour [configurer les navigateurs pour ddev](https://docs.ddev.com/en/stable/users/install/configuring-browsers/).

Ajoutons le tout à git
-----

D'abord, nous devons déterminer ce qui ne devrait pas être ajouté à git, en créant un fichier nommé /path/to/myproject/.gitignore.

Votre équipe a peut-être ses propres politiques sur ce qu'il faut ignorer, mais généralement votre fichier /path/to/myproject/.gitignore pourrait contenir :

    # Created by composr
    vendor
    # Created by composr
    web/core
    # Environment-specific
    web/sites/default/settings.php
    # Environment-specific
    web/sites/default/files
    # Created by composr
    web/modules/contrib
    # Created by composr
    web/themes/contrib
    # mac OS-specific
    .DS_Store
    # Anything else we don't want to commit can go in a
    # do-not-commit folder
    do-not-commit

Vous pouvez maintenant créer votre premier commit :

    git init
    git add .
    git commit -am 'Initial commit'

Vous pouvez tester ce que donne la récupération d'une toute nouvelle version de votre projet en supprimant les fichiers ignorés :

    git clean -dfX

À ce stade, votre site cessera de fonctionner jusqu'à ce que vous réinstalliez tout :

    cd /path/to/myproject
    ddev start
    ddev composer install
    ddev drush site:install -y

Voir aussi « Utiliser différentes bases de données », plus bas.

Notre premier test
-----

Notre premier test devrait être aussi simple que possible, et servir à s'assurer que le site est déployé et que le système de test fonctionne.

Dans notre cas, nous allons nous assurer que les mots « Log in » apparaissent sur la page d'accueil de notre site.

### Étape 1 : installer Lullabot ddev-playwright

Nous utiliserons [Lullabot ddev-playwright](https://github.com/Lullabot/ddev-playwright) pour intégrer les tests Playwright à ddev.

    cd /path/to/myproject
    ddev add-on get Lullabot/ddev-playwright
    mkdir -p test/playwright
    ddev exec -d /var/www/html/test/playwright npm init playwright@latest

L'outil vous posera maintenant une série de questions. Utilisons les valeurs par défaut partout pour ce projet. Ceci téléchargera des navigateurs comme Firefox et Chrome, utilisés pour les tests.

La prochaine étape installe Playwright :

    ddev install-playwright

Si vous obtenez l'erreur « sury.org signatures were invalid », consultez « Dépannage », plus bas.

    git add .
    git commit -am 'Added Lullabot/ddev-playwright'

### Étape 2 : exécuter les tests fournis avec Lullabot/ddev-playwright

    ddev test

Si tout s'est bien passé, vous devriez obtenir un message indiquant que tous les tests ont réussi.

Les tests se trouvent dans le répertoire /path/to/myproject/test/playwright/tests et concernent tous le domaine https://playwright.dev/, donc ils ne testent pas encore notre site Drupal.

/path/to/myproject/test/playwright/tests/example.spec.ts n'est qu'un exemple, vous pouvez donc le supprimer s'il fonctionne; à la prochaine étape, nous créerons notre propre test.

### Étape 3 : créer un test qui s'assure que les mots « Log in » apparaissent

Créez un fichier /path/to/myproject/test/playwright/tests/login.spec.ts avec le contenu suivant :

    import { test, expect } from '@playwright/test';

    test.use({
      ignoreHTTPSErrors: true,
    });

    test('home page has "Log in"', async ({ page }) => {
      await page.goto('https://myproject.ddev.site');
      await expect(page.locator('text=Log in')).toBeVisible();
    });

Exécutez :

    ddev test

Confirmez que tout fonctionne localement, puis faites un commit de l'ensemble :

    git add .
    git commit -am 'Added our test'

Intégration continue (CI)
-----

Que vous utilisiez GitLab Actions, GitHub Actions, CircleCI, Jenkins ou d'autres outils d'intégration continue, les concepts sont les mêmes, même si l'implémentation diffère.

Dans cet exemple, nous utiliserons GitHub Actions.

L'idée est que notre test soit exécuté chaque fois que nous poussons un commit sur n'importe quelle branche vers notre dépôt distant, et de savoir si un commit donné réussit ou échoue.

Un environnement d'intégration continue part généralement de zéro : seulement votre code et des instructions sur ce qu'il faut en faire. En particulier, il n'aura ni base de données configurée ni dépendances composer installées.

## Étape 1 : avoir un script pour déployer notre site

Avant d'exécuter les tests, l'intégration continue doit pouvoir déployer notre site localement. Pour ce faire, créons un script dans /path/to/myproject/scripts/deploy.sh :

    #!/bin/bash
    ddev start
    ddev composer install
    ddev drush site:install -y
    ddev describe

Pour l'instant, ceci créera une toute nouvelle base de données, ce que nous voudrons éventuellement changer (voir « Utiliser différentes bases de données » plus loin dans cet article).

## Étape 2 : indiquer à GitHub Actions comment exécuter nos tests

Nous devons aussi indiquer à GitHub Actions comment exécuter nos tests. Pour cela, nous créerons un fichier nommé /path/to/myproject/.github/workflows/test.yml :

    on: [push, pull_request]

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          # Checkout the code
          - uses: actions/checkout@v5
          # Use https://github.com/ddev/github-action-setup-ddev
          # to set up Ddev on GitHub Actions.
          - name: Setup DDEV
            uses: ddev/github-action-setup-ddev@v1
          # Run our deploy script, which starts Ddev and installs Drupal
          - run: ./scripts/deploy.sh
          # Install playwright and browsers
          - run: ddev install-playwright
          # Run our tests
          - run: ddev playwright test

Ce fichier demande à GitHub Actions d'effectuer une série d'étapes chaque fois que nous poussons un commit ou créons une demande de tirage (pull request); elles sont décrites dans les commentaires ou se passent d'explication.

*Il est important que votre dépôt GitHub porte exactement le même nom que votre répertoire local, dans cet exemple « myproject », sinon notre test ne pourra pas trouver le site à https://myproject.ddev.site.*

## Étape 3 : exécuter le test sur GitHub

Faites un commit de ce qui précède et poussez le tout vers GitHub :

    git add .
    git commit -am 'Added CI configuration'
    git push

Maintenant, dans l'interface de GitHub, sous l'onglet des actions, vous devriez voir que le test est en cours. Si tout va bien, vous devriez voir que le test a réussi.

Dans notre exemple, le test a pris environ 5 minutes, ce qui respecte le seuil de 15 minutes que nous nous étions fixé.

S'il échoue, bon débogage!

Utiliser différentes bases de données
-----

Jusqu'à présent, notre pipeline est le suivant :

* installer le code avec composer
* installer une toute nouvelle base de données avec `ddev drush site:install -y`
* tester ce (tout nouveau) site

Cependant, notre conception d'un site web n'est pas un tout nouveau site Drupal; c'est plutôt une combinaison :

* du code
* de la configuration (par exemple : le module x devrait être actif)
* de la base de données (qui peut être mise à jour avec la configuration la plus récente, et qui contient aussi du contenu comme des nœuds et des utilisateurs)

Notre fonctionnalité définie dans « Un exemple », plus haut, comporte les trois :

* le code est Drupal lui-même et views, ou peut-être du code sur mesure.
* la configuration est le type de contenu de blogue et la définition de la vue
* la base de données contient les articles de blogue eux-mêmes, dont certains sont publiés et d'autres non

Notre test a besoin de tout cela pour fonctionner.

Nous avons trois options pour y arriver :

* Option 1 : utiliser une base de données de production
* Option 2 : reconstruire le site à partir de zéro pour le test
* Option 3 : inclure une version allégée d'une base de données dans git

Toutes les options sont viables et peuvent être utiles à différentes équipes. Nous utiliserons l'option 3, mais voici les avantages et les inconvénients de chacune :

### Option 1 : utiliser une base de données de production

*Avantages* :

* Notre environnement de test ressemble à la production.

*Inconvénients* :

* Il faut un mécanisme sûr pour que les développeurs et l'environnement d'intégration continue récupèrent la base de données de production.
* L'état de la base de données de production n'est pas sous contrôle de version et peut changer à tout moment.
* Notre code n'est pas très utile sans accès à une base de données externe qui n'est pas sous contrôle de version; le code n'est pas autonome.

### Option 2 : reconstruire le site à partir de zéro pour le test

*Avantages* :

* Notre code est autonome et peut être testé sans aucune ressource externe.

*Inconvénients* :

* Il peut être difficile de préparer le système pour les tests, car il faut plusieurs étapes, dont la création de contenu et d'utilisateurs, avant de pouvoir exécuter notre test.
* Lent

### Option 3 : inclure une version allégée d'une base de données dans git

*Avantages* :

* Notre code est autonome et peut être testé sans aucune ressource externe.
* Importer une base de données contenue dans git est rapide

*Inconvénients* :

* Le fichier de base de données peut devenir gros et encombrant, et peut devoir être mis à jour régulièrement pour refléter les changements dans le code.

Conserver une base de données de départ minimale et allégée dans git
-----

Comme notre code changera avec le temps, nous avons besoin d'une méthode facile pour exporter notre base de données vers notre dépôt git.

Créons un script pour le faire :

    mkdir -p ./scripts
    touch ./scripts/export-data.sh
    chmod +x ./scripts/export-data.sh

Voici une implémentation possible de ./scripts/export-data.sh :

    #!/bin/bash
    rm -rf ./starter-data
    mkdir -p ./starter-data
    ddev drush sql:dump \
      --skip-tables-list=cache,cache_*,watchdog,search_index \
      --structure-tables-list=cache,cache_*,watchdog,search_index \
      >> ./starter-data/initial.sql
    docker cp ddev-starterkit-drupal-ddev-web:/var/www/html/web/sites/default/files ./starter-data/files
    # Get rid of stuff we don't want in our starter data
    rm -rf ./starter-data/files/.htaccess
    rm -rf ./starter-data/files/css
    rm -rf ./starter-data/files/js
    rm -rf ./starter-data/files/php
    rm -rf ./starter-data/files/styles
    rm -rf ./starter-data/files/sync

Exécutons-le :

    ./scripts/export-data.sh

Ce script est destiné aux développeurs qui veulent mettre à jour la base de données de départ. En théorie, vous n'avez pas besoin de le faire si souvent, car la plupart des changements à la base de données seront des changements de configuration, qui peuvent être exportés et importés avec le système de gestion de configuration de Drupal, et non des changements de contenu, qui sont ce que nous exportons ici.

Cependant, disons que vous voulez tester un système qui exige la présence d'articles de blogue dans la base de données : vous pourriez utiliser ce script.

Modifier notre script de déploiement pour utiliser la base de données de départ, et non en créer une nouvelle
-----

./scripts/deploy.sh contient actuellement cette ligne :

    ddev drush site:install -y

Modifions-la pour utiliser notre base de données de départ.

    ddev drush site:install minimal -y
    ddev drush sqlc < ./starter-data/initial.sql

Déployons maintenant de nouveau :

    ./scripts/deploy.sh

À ce stade, votre site devrait fonctionner avec le contenu de votre base de données de départ.

Coder une partie de notre fonctionnalité d'exemple, et son test
-----

Dans « Un exemple », plus haut, nous avons défini notre fonctionnalité ainsi : « Les utilisateurs anonymes devraient voir tous les articles de blogue publiés, en ordre inverse de date de publication, sur la page d'accueil; les administrateurs devraient voir tous les articles, publiés ou non; il devrait y avoir 5 articles par page. »

OK, codons cela :

### Étape 1 : écrire un test qui échoue

Dans le plus pur esprit du développement piloté par les tests, nous commencerons par écrire le test avant d'écrire le code : ajoutez un fichier nommé ./test/playwright/tests/article-list.spec.ts :

    import { test, expect } from '@playwright/test';

    test.use({
      ignoreHTTPSErrors: true,
    });

    test('Anonymous users see 5 latest published articles.', async ({ page }) => {
      await page.goto('https://starterkit-drupal-ddev.ddev.site');
      // Article 7 is unpublished, so it should not be visible to anonymous
      // users.
      await expect(page.locator('text=ArticleSeven')).toHaveCount(0);
      await expect(page.locator('text=ArticleSix')).toBeVisible();
      await expect(page.locator('text=ArticleTwo')).toBeVisible();
      // Only five articles per page, so article one should not be visible.
      await expect(page.locator('text=ArticleOne')).toHaveCount(0);
    });

Exécutons maintenant notre test et assurons-nous qu'il échoue :

    ddev playwright test

Vous pourriez en faire un commit sur une nouvelle branche et la pousser vers votre serveur d'intégration continue, pour vous assurer que la branche y échoue aussi.

### Étape 2 : créer la configuration et le contenu de votre fonctionnalité

Commencez par ajouter 7 articles en ordre de date de création, avec le statut de publication suivant :

* ArticleOne (publié)
* ArticleTwo (publié)
* ArticleThree (publié)
* ArticleFour (publié)
* ArticleFive (publié)
* ArticleSix (publié)
* ArticleSeven (non publié)

### Étape 3 : mettre à jour notre base de données de départ avec ce contenu fictif

    ./scripts/export-data.sh

### Étape 4 : implémenter la fonctionnalité

Cet exemple se veut simple, nous l'implémenterons donc avec le module « views » du cœur de Drupal :

* Modifiez /admin/structure/views/view/frontpage/edit/page_1
* Retirez le filtre « published » et mettez plutôt « Published or admin »
* Assurez-vous d'afficher 5 éléments par page

### Étape 5 : commencer à utiliser la gestion de configuration

Vous pouvez stocker votre configuration où vous voulez, mais pour cet exemple nous la stockerons dans ./web/config, qui, sur votre conteneur, est le répertoire /var/www/html/web/config.

Créons un script nommé ./scripts/export-config.sh :

    touch ./scripts/export-config.sh
    chmod +x ./scripts/export-config.sh

    #!/bin/bash
    mkdir -p ./web/config
    ddev drush config:export --destination=/var/www/html/web/config

Nous devons aussi importer notre configuration dans notre script de déploiement; modifions donc ./scripts/deploy.sh pour y ajouter la ligne suivante, juste après l'importation de notre base de données :

    ddev drush config:import -y --source=/var/www/html/web/config

### Étape 6 : confirmer que tout fonctionne pour les utilisateurs anonymes

    ddev playwright test
    git add .
    git commit -am 'Anonymous users see the latest 5 published articles'

### Étape 7 : s'assurer que notre action GitHub réussit

Une fois ceci poussé vers GitHub, votre action GitHub devrait réussir. Sinon, bon débogage!

Comment notre test se connecte-t-il en tant qu'administrateur?
-----

Nous pourrions mettre un mot de passe comme « admin » dans notre base de données de départ, puis demander à notre test de se connecter avec ce mot de passe. Cela pose le risque de sécurité suivant : disons que nous utilisons la base de données de départ pour déployer un environnement de préproduction, et que cet environnement est accessible depuis internet. N'importe qui pourrait alors s'y connecter en tant qu'administrateur avec le mot de passe « admin », ce qui n'est pas bon. Même si le mot de passe est plus complexe, il est contraire aux bonnes pratiques de l'avoir dans notre code.

Donc, au lieu d'exécuter nos tests comme ceci :

    ddev playwright test

Créons un nouveau fichier qui modifiera le mot de passe de l'utilisateur admin juste avant d'exécuter les tests, puis exécutera les tests avec ce mot de passe :

    touch ./scripts/playwright-test.sh
    chmod +x ./scripts/playwright-test.sh

Dans ce fichier :

    #!/bin/bash
    # Get a random password
    PASSWORD=$(openssl rand -base64 12)
    ddev drush upwd admin $PASSWORD
    # https://github.com/Lullabot/ddev-playwright/issues/77
    ddev exec -s web /bin/bash -c "export ADMIN_PASSWORD=$PASSWORD && cd test/playwright && yarn && yarn playwright test"

Enfin, dans .github/workflows/test.yml, remplacez :

    - run: ddev playwright test

par :

    - run: ./scripts/playwright-test.sh

Modifions maintenant ./test/playwright/tests/article-list.spec.ts et ajoutons-y ceci :

    test('Admins users see 5 latest articles, whether they are published or not.', async ({ page }) => {
      await page.goto('https://starterkit-drupal-ddev.ddev.site/user/login');
      await page.fill('input[name="name"]', 'admin');
      console.log('Using the password from the environment variable ADMIN_PASSWORD: ' + process.env.ADMIN_PASSWORD);
      await page.fill('input[name="pass"]', process.env.ADMIN_PASSWORD!);
      await page.click('input.form-submit');
      await page.click('text=Home');
      // Article 7 is unpublished, so it should not be visible to anonymous
      // users.
      // In admin mode there might be several items with the text ArticleSeven,
      // for example, which Playwright does not like. So we'll target instead
      // the link to the article, which is unique.
      await expect(page.locator('h2 a[href="/node/7"]')).toBeVisible();
      await expect(page.locator('h2 a[href="/node/6"]')).toBeVisible();
    });

Mettez à jour votre .gitignore, faites un commit et poussez :

    echo "node_modules" >> .gitignore
    echo "yarn.lock" >> .gitignore
    git add .
    git commit -am 'Admins users see the latest 5 articles, whether they are published or not.'

Conclusion
-----

Nous avons vu une approche pour intégrer Ddev, Drupal et Playwright, et comment mettre en place un pipeline d'intégration continue pour exécuter nos tests sur GitHub Actions. Nous avons aussi vu comment conserver une base de données de départ dans git, et comment l'utiliser dans notre script de déploiement.

Le code complet qui accompagne cet article se trouve à <https://github.com/dcycle/starterkit-drupal-ddev/>.

Dépannage
-----

### failed to CreateOrResumeMutagenSync on Mutagen sync

*D'abord, assurez-vous d'avoir la dernière version de Ddev*.

[Mutagen](https://ddev.com/blog/mutagen-functionality-issues-debugging/) est un outil de performance qui exclut certains fichiers de la synchronisation. Il est conçu pour être transparent, mais peut parfois causer des problèmes. Si vous rencontrez ce problème, essayez d'exécuter :

    ddev mutagen reset
    ddev start

Si cela cause toujours des problèmes, vous pouvez désactiver mutagen :

    ddev mutagen reset
    ddev config --performance-mode=none
    ddev start

J'ai toutefois constaté que cela cause des problèmes de performance majeurs. Si vous l'avez fait et voulez revenir en arrière, vous pouvez exécuter :

    ddev config --performance-mode=mutagen

pour avoir une vue plus détaillée de ce qui se passe.

### sury.org signatures were invalid

Ceci peut arriver pendant l'étape « ddev install-playwright » (voir plus haut).

https://github.com/Lullabot/ddev-playwright/issues/75

### La construction des images du projet prend une éternité

Ceci peut arriver si vous exécutez `ddev install-playwright` dans une fenêtre de terminal, et `ddev start` dans une autre en même temps. La solution est d'exécuter `ddev install-playwright` et d'attendre qu'il se termine avant d'exécuter `ddev start`.

Si `ddev start` prend toujours une éternité, vous pouvez exécuter :

    ddev debug rebuild

Dans mon cas, une connexion internet lente causait des problèmes.

Mais le système télécharge aussi parfois tous les navigateurs même s'ils devraient en théorie avoir déjà été téléchargés; je ne sais pas pourquoi.

Voir <https://github.com/ddev/ddev/issues/782> pour plus d'information.

### Avertissements d'espace disque

`Your Docker install has only 2179480 available disk space, less than 5000000 warning level` ou `no space left on device`.

Si vous obtenez ceci, essayez :

   docker system prune

Je dois le faire régulièrement pour éviter des problèmes.

Ressources
-----

* [Instructions d'installation de Ddev](https://docs.ddev.com/en/stable/users/install/)
* [Install Drupal Locally with DDEV for Drupal 7, 8, 9, 10, and 11, Drupalize Me; 3 juin 2025](https://drupalize.me/tutorial/install-drupal-locally-ddev)
* [Lullabot ddev-playwright](https://github.com/Lullabot/ddev-playwright)
