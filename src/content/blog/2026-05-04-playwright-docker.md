---
title: "Playwright and Docker"
translated_title: "Playwright et Docker"
date: 2026-05-04T00:00:00.003Z
id: 2026-05-04
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2026-05-04/playwright-docker/
redirect_from:
  - /blog/2026-05-04/
  - /node/2026-05-04/
---

<!-- lang: en -->

In the article [Ddev, Drupal and Playwright (April 23, 2026)](/en/blog/2026-04-23/ddev-drupal-playwright/), we looked at how to integrate Drupal, Ddev and Playwright using the [Lullabot/ddev-playwright extension](https://github.com/Lullabot/ddev-playwright).

Although it works great, this raises the question of strong coupling between these technologies. In other words, if Ddev falls out of favour (as Kalabox or Lando did); or if Playwright falls out of favour (as Selenium or Puppeteer did), will we need a new "glue" layer to replace the Lullabot/ddev-playwright extension?

Or can we do without it?

In this article we will explore the possibility of plugging Playwright into Ddev without the Lullabot/ddev-playwright extension, as good and well maintained as it is, with the goal of looser coupling between our systems.

What are we trying to accomplish?
-----

Our Ddev setup is basically a layer on top of Docker. So we will try to plug Playwright into Ddev's Docker setup directly; eventually we can use the same appraoch to plug in other tools, such as broken link checkers, accessibility checkers, in much the same way.

Step one: running Playwright on Docker
-----

Let's start by running a playwright test directly on Docker, without any integration to anything.

Let's say we want to confirm that the site Amazon.com contains the words "Sign in", we might create a file which *is the only file in* ./test/playwright/amazon.spec.ts which contains:

    import { test, expect } from '@playwright/test';

    test('Amazon contains Sign In', async ({ page }) => {
      await page.goto('https://www.amazon.com');
      await expect(page.getByText('Sign in')).toBeVisible();
    });

Now we can run this test directly on [Playwright's Docker image](https://playwright.dev/docs/docker), like this:

    docker run --rm \
      -v "$(pwd)":/app \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test/playwright/amazon.spec.ts"

And you will should see something like:

    ✓  1 test/playwright/amazon.spec.ts:3:5 › Amazon contains Sign In (801ms)
    1 passed (1.5s)

Step two: Plugging Playwright onto your own project
-----

Let's start by grabbing the https://github.com/dcycle/starterkit-drupal-ddev and starting it:

    ddev start
    ddev describe

Your website should now be up and running.

Before continuing, remember how we ran our Playwright tests (with Lullabot/ddev-playwright) in the article [Ddev, Drupal and Playwright (April 23, 2026)](/en/blog/2026-04-23/ddev-drupal-playwright/):

    ddev install-playwright
    ./scripts/playwright-test.sh

And you will see the passing tests:

    9 passed (5.3s)

This same approach is [exactly what we are using in GitHub Actions for continuous integration](https://github.com/dcycle/starterkit-drupal-ddev/blob/98ccc219a876aa3c047dd6b3113615ad7b862062/.github/workflows/test.yml) and running it on GitHub Actions [takes about 4 minutes](https://github.com/dcycle/starterkit-drupal-ddev/actions/runs/24841626768).

*Now let's try running this without Lullabot/ddev-playwright*:

The first thing we need to do is to figure out the name of network we're using:

    \$ docker network ls
    NETWORK ID     NAME                                  DRIVER    SCOPE
    c9cf026f319b   ddev-starterkit-drupal-ddev_default   bridge    local
    ...

So in our case our network is called `dev-starterkit-drupal-ddev_default`, so we need to attach our Docker container to this docker network.

Within that network, our Drupal site is available at http://web (the name of the container within the network), so in:

* ./test/playwright/tests/article-list.spec.ts
* ./test/playwright/tests/login.spec.ts

Let's change all instances of:

    https://starterkit-drupal-ddev.ddev.site

to

    http://web

And remove these lines:

    test.use({
      ignoreHTTPSErrors: true,
    });

And now, let's run our login without Lullabot/ddev-playwright.:

    docker run --rm \
      -v "$(pwd)/test/playwright/tests":/app/test \
      --network ddev-starterkit-drupal-ddev_default \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test/login.spec.ts"

That should work fine. To run the test which logs on as an administrator, we'll rest the admin password and inform our test of it:

    PASSWORD=$(openssl rand -base64 12)
    ddev drush upwd admin $PASSWORD
    docker run --rm \
      -v "$(pwd)/test/playwright/tests":/app/test \
      -e ADMIN_PASSWORD=$PASSWORD \
      --network ddev-starterkit-drupal-ddev_default \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test"

This should give you:

    ✓  1 test/login.spec.ts:3:5 › home page has "Log in" (119ms)
    ✓  2 test/article-list.spec.ts:3:5 › Anonymous users see 5 latest published articles. (134ms)
    Using the password from the environment variable ADMIN_PASSWORD: yUVNCdOp/TrIxHv+
    ✓  3 test/article-list.spec.ts:14:5 › Admins users see 5 latest articles, whether they are published or not. (410ms)

    3 passed (1.1s)

I have created a new branch ["no-extension" in the dcycle/starterkit-drupal-ddev]() which cleans this up a bit and runs the test on GitHub Actions.

The test is run rather quickly, within [2.5 minutes](https://github.com/dcycle/starterkit-drupal-ddev/actions/runs/25333210100/job/74271816362).

A few notes:

* Our "direct" approach does not use multiple browsers, just Chromium.
* We could still tweak this a bit, for example it might be interesting to maintain an image based on mcr.microsoft.com/playwright:v1.59.1-noble, for example, with @playwright/test preinstalled

Regarding the use of different browsers, this is an interesting idea, although I'm not against just testing on Chromium if it means more speed and simplicity, at least for certain projects.

<!-- lang: fr -->

Dans l'article [Ddev, Drupal et Playwright (23 avril 2026)](/fr/blogue/2026-04-23/ddev-drupal-playwright/), nous avons vu comment intégrer Drupal, Ddev et Playwright au moyen de [l'extension Lullabot/ddev-playwright](https://github.com/Lullabot/ddev-playwright).

Bien que cela fonctionne très bien, la question du couplage fort entre ces technologies se pose. Autrement dit, si Ddev tombe en désuétude (comme Kalabox ou Lando), ou si Playwright tombe en désuétude (comme Selenium ou Puppeteer), aurons-nous besoin d'une nouvelle couche de « colle » pour remplacer l'extension Lullabot/ddev-playwright?

Ou pouvons-nous nous en passer?

Dans cet article, nous explorerons la possibilité de brancher Playwright à Ddev sans l'extension Lullabot/ddev-playwright, aussi bonne et bien maintenue soit-elle, dans le but d'obtenir un couplage plus faible entre nos systèmes.

Qu'essayons-nous d'accomplir?
-----

Notre configuration Ddev est essentiellement une couche par-dessus Docker. Nous essaierons donc de brancher Playwright directement à la configuration Docker de Ddev; nous pourrons éventuellement utiliser la même approche pour brancher d'autres outils, comme des vérificateurs de liens brisés ou d'accessibilité, à peu près de la même façon.

Étape un : exécuter Playwright sur Docker
-----

Commençons par exécuter un test Playwright directement sur Docker, sans aucune intégration.

Disons que nous voulons confirmer que le site Amazon.com contient les mots « Sign in »; nous pourrions créer un fichier, qui *est le seul fichier dans* ./test/playwright/amazon.spec.ts et qui contient :

    import { test, expect } from '@playwright/test';

    test('Amazon contains Sign In', async ({ page }) => {
      await page.goto('https://www.amazon.com');
      await expect(page.getByText('Sign in')).toBeVisible();
    });

Nous pouvons maintenant exécuter ce test directement sur [l'image Docker de Playwright](https://playwright.dev/docs/docker), comme ceci :

    docker run --rm \
      -v "$(pwd)":/app \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test/playwright/amazon.spec.ts"

Et vous devriez voir quelque chose comme :

    ✓  1 test/playwright/amazon.spec.ts:3:5 › Amazon contains Sign In (801ms)
    1 passed (1.5s)

Étape deux : brancher Playwright à votre propre projet
-----

Commençons par récupérer https://github.com/dcycle/starterkit-drupal-ddev et par le démarrer :

    ddev start
    ddev describe

Votre site web devrait maintenant fonctionner.

Avant de continuer, rappelez-vous comment nous exécutions nos tests Playwright (avec Lullabot/ddev-playwright) dans l'article [Ddev, Drupal et Playwright (23 avril 2026)](/fr/blogue/2026-04-23/ddev-drupal-playwright/) :

    ddev install-playwright
    ./scripts/playwright-test.sh

Et vous verrez les tests qui réussissent :

    9 passed (5.3s)

Cette même approche est [exactement celle que nous utilisons dans GitHub Actions pour l'intégration continue](https://github.com/dcycle/starterkit-drupal-ddev/blob/98ccc219a876aa3c047dd6b3113615ad7b862062/.github/workflows/test.yml), et son exécution sur GitHub Actions [prend environ 4 minutes](https://github.com/dcycle/starterkit-drupal-ddev/actions/runs/24841626768).

*Essayons maintenant de l'exécuter sans Lullabot/ddev-playwright* :

La première chose à faire est de trouver le nom du réseau que nous utilisons :

    \$ docker network ls
    NETWORK ID     NAME                                  DRIVER    SCOPE
    c9cf026f319b   ddev-starterkit-drupal-ddev_default   bridge    local
    ...

Dans notre cas, notre réseau s'appelle donc `dev-starterkit-drupal-ddev_default`; nous devons attacher notre conteneur Docker à ce réseau Docker.

Dans ce réseau, notre site Drupal est disponible à http://web (le nom du conteneur dans le réseau), donc dans :

* ./test/playwright/tests/article-list.spec.ts
* ./test/playwright/tests/login.spec.ts

Changeons toutes les occurrences de :

    https://starterkit-drupal-ddev.ddev.site

par

    http://web

Et retirons ces lignes :

    test.use({
      ignoreHTTPSErrors: true,
    });

Et maintenant, exécutons notre test de connexion sans Lullabot/ddev-playwright :

    docker run --rm \
      -v "$(pwd)/test/playwright/tests":/app/test \
      --network ddev-starterkit-drupal-ddev_default \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test/login.spec.ts"

Cela devrait bien fonctionner. Pour exécuter le test qui se connecte en tant qu'administrateur, nous réinitialiserons le mot de passe de l'administrateur et en informerons notre test :

    PASSWORD=$(openssl rand -base64 12)
    ddev drush upwd admin $PASSWORD
    docker run --rm \
      -v "$(pwd)/test/playwright/tests":/app/test \
      -e ADMIN_PASSWORD=$PASSWORD \
      --network ddev-starterkit-drupal-ddev_default \
      -w /app \
      --ipc=host \
      mcr.microsoft.com/playwright:v1.59.1-noble \
      bash -c "npm init -y && npm install @playwright/test && npx playwright test test"

Ceci devrait vous donner :

    ✓  1 test/login.spec.ts:3:5 › home page has "Log in" (119ms)
    ✓  2 test/article-list.spec.ts:3:5 › Anonymous users see 5 latest published articles. (134ms)
    Using the password from the environment variable ADMIN_PASSWORD: yUVNCdOp/TrIxHv+
    ✓  3 test/article-list.spec.ts:14:5 › Admins users see 5 latest articles, whether they are published or not. (410ms)

    3 passed (1.1s)

J'ai créé une nouvelle branche [« no-extension » dans dcycle/starterkit-drupal-ddev]() qui fait un peu de ménage et exécute le test sur GitHub Actions.

Le test s'exécute assez rapidement, en moins de [2,5 minutes](https://github.com/dcycle/starterkit-drupal-ddev/actions/runs/25333210100/job/74271816362).

Quelques remarques :

* Notre approche « directe » n'utilise pas plusieurs navigateurs, seulement Chromium.
* Nous pourrions encore peaufiner le tout; par exemple, il pourrait être intéressant de maintenir une image basée sur mcr.microsoft.com/playwright:v1.59.1-noble, avec @playwright/test préinstallé

Quant à l'utilisation de différents navigateurs, c'est une idée intéressante, mais je n'ai rien contre le fait de tester seulement sur Chromium si cela signifie plus de rapidité et de simplicité, du moins pour certains projets.
