---
title:  "Fast-track local Drupal 8 core patch development and testing"
translated_title: "Développer et tester rapidement en local des correctifs au cœur de Drupal 8"
date:   2018-04-07
tags:
  - blog
  - planet
id: 2018-04-07
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
permalink: /blog/2018-04-07/fast-local-d8-core-patch-dev-testing/
redirect_from:
  - /blog/2018-04-07/
---

<!-- lang: en -->

The process documented process for [setting up a local environment](https://www.drupal.org/dev-env) and [running tests locally](https://www.drupal.org/docs/8/phpunit/running-phpunit-tests) is, in my opinion, so complex that it can be a barrier to even determined developers.

For those wishing to locally test and develop core patches, I think it is possible to automate the process down to a few steps and few minutes; here is an example with a core issue, [#2273889 Don't use one language's plural index formula with another language's string in the case of untranslated strings using format_plural()](https://www.drupal.org/project/drupal/issues/2273889), which, at the time of this writing, results in the number 0 being displayed as 1 in certain cases.

Is it possible to start useful local development on this within 10 minutes on a computer with nothing installed except Docker? Let's try...

Step 1: install Docker
-----

Install and launch [Docker](https://store.docker.com/search?offering=community&type=edition). Everything we need, Apache web server, MySql server, Drush, Drupal, will reside on Docker containers, so we won't need to install anything locally except Docker.

Step 2: launch a dev environment
-----

I have create a [project hosted on GitHub](https://github.com/dcycle/drupal8_core_dev_helper) which will help you set up everything you need in Docker contains without local dependencies other than Docker, or any manual steps. Set it up by running:

    git clone https://github.com/dcycle/drupal8_core_dev_helper.git && \
      cd drupal8_core_dev_helper && \
      ./scripts/deploy.sh`

This will create everything you need: a webserver container and database container, and your Drupal core code which will be placed in ./drupal8_core_dev_helper/drupal; near the end of the output of ./scripts/deploy.sh, you will see **a login link to your development environment**. Confirm you can access that local development environment at an address like http://0.0.0.0:SOME-PORT. (The port is random.)

The first time you run this, it will have to download Docker images with Drupal, MySQL, and install everything you need for local development. Future runs will be a lot faster.

See the [project's README](https://github.com/dcycle/drupal8_core_dev_helper) for more details.

In your dev environment, you can confirm that the problem exists (provided the issue has not yet been fixed) by **following the instructions in the ["To reproduce this problem:"](https://www.drupal.org/project/drupal/issues/2273889) section of the issue description on your local development environment**.

Any calls to **drush** can be run on the Docker container like so:

    docker-compose exec drupal /bin/bash -c 'drush ...'

For example:

    docker-compose exec drupal /bin/bash -c 'drush en locale language -y'

If you want to run drush directly, you can connect to your container like so:

    docker-compose exec drupal /bin/bash

This will result in the following prompt _on the container_:

    root@4744431352a1:/var/www/html#

Now you can run drush commands directly on the container:

    drush eval "print_r(\Drupal::translation()->formatPlural(0, '1 whatever', '@count whatevers', array(), array('langcode' => 'fr')) . PHP_EOL);"

Because the drupal8_core_dev_helper project also pre-installs [devel](https://www.drupal.org/project/devel) on your environment, you can also confirm the problem exists by visiting /devel/php and executing:

    dpm((string) (\Drupal::translation()->formatPlural(0, '1 whatever', '@count whatevers', array(), array('langcode' => 'fr'))));

Whether you do this by Drush or /devel/php, the result should be the same if the issue has not been resolved: **1 whatever** instead of **0 whatevers**.

Step 3: get a local version of the patch and apply it
-----

In this example, we'll look at the patch [in comment #32 of our formatPlural issue, referenced above](https://www.drupal.org/project/drupal/issues/2273889#comment-12561748). If the issue has been resolved since this blog post has been written, follow along with another patch.

    cd drupal8_core_dev_helper
    curl https://www.drupal.org/files/issues/2018-04-07/2273889-31-core-8.5.x-plural-index-no-test.patch -O
    cd ./drupal && patch -p1 < ../2273889-31-core-8.5.x-plural-index-no-test.patch

You have now patched your local version of Drupal. You can try the "0 whatevers" test again and the bug should be fixed.

Running tests
-----

Now the real fun begins... and the "fast-track" ends.

For any patch to be considered for inclusion in Drupal core, it will need to (a) not break existing tests; and (b) provide a test which, without the patch, confirms that the problem exists.

Let's [head back to comment #32 of issue #2273889](https://www.drupal.org/project/drupal/issues/2273889#comment-12561748) and see if our patch is breaking anything. Clicking on "PHP 7 & MySQL 5.5 23,209 pass, 17 fail" will bring us to the [test results page](https://www.drupal.org/pift-ci-job/933418), which at first glance seems indecipherable. You'll notice that [our seemingly simple change to the PluralTranslatableMarkup.php file](https://www.drupal.org/files/issues/2018-04-07/2273889-31-core-8.5.x-plural-index-no-test.patch) is causing a number of tests to fail: HelpEmptyPageTest, EntityTypeTest...

Let's start by finding the test which is most likely to be directly related to our change by searching on the [test results page](https://www.drupal.org/pift-ci-job/933418) for the string "PluralTranslatableMarkupTest" (this is name of the class we changed, with the word Test appended), which shows that it is failing:

    Testing Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest
    .E

We need to figure out where that file resides, by typing:

    cd /path/to/drupal8_core_dev_helper/drupal/core
    find . -name 'PluralTranslatableMarkupTest.php'

This tells us it is at ./tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php.

Because we have a predictable Docker container, we can relatively easily run this test locally:

    cd /path/to/drupal8_core_dev_helper
    docker-compose exec drupal /bin/bash -c 'cd core && \
      ../vendor/bin/phpunit \
      ./tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php'

You should now see the test results for only PluralTranslatableMarkupTest:

    PHPUnit 6.5.7 by Sebastian Bergmann and contributors.

    Testing Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest
    .E                                                                  2 / 2 (100%)

    Time: 16.48 seconds, Memory: 6.00MB

    There was 1 error:

    1) Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest::testPluralTranslatableMarkupSerialization with data set #1 (2, 'plural 2')
    Error: Call to undefined method Mock_TranslationInterface_4be32af3::getStringTranslation()

    /var/www/html/core/lib/Drupal/Core/StringTranslation/PluralTranslatableMarkup.php:150
    /var/www/html/core/lib/Drupal/Core/StringTranslation/PluralTranslatableMarkup.php:121
    /var/www/html/core/tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php:31

    ERRORS!
    Tests: 2, Assertions: 1, Errors: 1.

How to fix this, indeed _whether_ this will be fixed, is a whole nother story, a story fraught with dependency injection, mock objects, method stubs... More an adventure, really, than a story. An adventure which deserves to be told, just not right now.

<!-- lang: fr -->

Le processus documenté pour [mettre en place un environnement local](https://www.drupal.org/dev-env) et [exécuter des tests localement](https://www.drupal.org/docs/8/phpunit/running-phpunit-tests) est, à mon avis, si complexe qu'il peut être un obstacle même pour des développeurs déterminés.

Pour ceux qui veulent tester et développer localement des correctifs au cœur, je pense qu'il est possible d'automatiser le processus et de le réduire à quelques étapes et quelques minutes; voici un exemple avec un billet du cœur, [#2273889 Don't use one language's plural index formula with another language's string in the case of untranslated strings using format_plural()](https://www.drupal.org/project/drupal/issues/2273889), qui, au moment d'écrire ces lignes, fait en sorte que le nombre 0 s'affiche comme 1 dans certains cas.

Est-il possible de commencer un développement local utile sur ce billet en moins de 10 minutes, sur un ordinateur où rien n'est installé sauf Docker? Essayons...

Étape 1 : installer Docker
-----

Installez et lancez [Docker](https://store.docker.com/search?offering=community&type=edition). Tout ce dont nous avons besoin, le serveur web Apache, le serveur MySql, Drush, Drupal, se trouvera dans des conteneurs Docker; nous n'aurons donc rien à installer localement sauf Docker.

Étape 2 : lancer un environnement de développement
-----

J'ai créé un [projet hébergé sur GitHub](https://github.com/dcycle/drupal8_core_dev_helper) qui vous aidera à mettre en place tout ce dont vous avez besoin dans des conteneurs Docker, sans dépendances locales autres que Docker ni étapes manuelles. Mettez-le en place en exécutant :

    git clone https://github.com/dcycle/drupal8_core_dev_helper.git && \
      cd drupal8_core_dev_helper && \
      ./scripts/deploy.sh`

Cela créera tout ce dont vous avez besoin : un conteneur de serveur web et un conteneur de base de données, ainsi que le code du cœur de Drupal, qui sera placé dans ./drupal8_core_dev_helper/drupal; vers la fin du résultat de ./scripts/deploy.sh, vous verrez **un lien de connexion à votre environnement de développement**. Confirmez que vous pouvez accéder à cet environnement local à une adresse comme http://0.0.0.0:SOME-PORT. (Le port est aléatoire.)

La première fois, il faudra télécharger des images Docker avec Drupal et MySQL, et installer tout ce dont vous avez besoin pour le développement local. Les exécutions suivantes seront beaucoup plus rapides.

Voir le [README du projet](https://github.com/dcycle/drupal8_core_dev_helper) pour plus de détails.

Dans votre environnement de développement, vous pouvez confirmer que le problème existe (à condition qu'il n'ait pas encore été corrigé) en **suivant les instructions de la section [« To reproduce this problem: »](https://www.drupal.org/project/drupal/issues/2273889) de la description du billet dans votre environnement de développement local**.

Tout appel à **drush** peut être exécuté dans le conteneur Docker comme ceci :

    docker-compose exec drupal /bin/bash -c 'drush ...'

Par exemple :

    docker-compose exec drupal /bin/bash -c 'drush en locale language -y'

Si vous voulez exécuter drush directement, vous pouvez vous connecter à votre conteneur comme ceci :

    docker-compose exec drupal /bin/bash

Vous obtiendrez l'invite suivante _dans le conteneur_ :

    root@4744431352a1:/var/www/html#

Vous pouvez maintenant exécuter des commandes drush directement dans le conteneur :

    drush eval "print_r(\Drupal::translation()->formatPlural(0, '1 whatever', '@count whatevers', array(), array('langcode' => 'fr')) . PHP_EOL);"

Comme le projet drupal8_core_dev_helper préinstalle aussi [devel](https://www.drupal.org/project/devel) dans votre environnement, vous pouvez également confirmer que le problème existe en visitant /devel/php et en exécutant :

    dpm((string) (\Drupal::translation()->formatPlural(0, '1 whatever', '@count whatevers', array(), array('langcode' => 'fr'))));

Que vous le fassiez avec Drush ou /devel/php, le résultat devrait être le même si le problème n'a pas été résolu : **1 whatever** au lieu de **0 whatevers**.

Étape 3 : obtenir une version locale du correctif et l'appliquer
-----

Dans cet exemple, nous utiliserons le correctif [du commentaire no 32 de notre billet formatPlural, mentionné plus haut](https://www.drupal.org/project/drupal/issues/2273889#comment-12561748). Si le problème a été résolu depuis la rédaction de cet article, suivez avec un autre correctif.

    cd drupal8_core_dev_helper
    curl https://www.drupal.org/files/issues/2018-04-07/2273889-31-core-8.5.x-plural-index-no-test.patch -O
    cd ./drupal && patch -p1 < ../2273889-31-core-8.5.x-plural-index-no-test.patch

Vous avez maintenant corrigé votre version locale de Drupal. Vous pouvez réessayer le test « 0 whatevers », et le bogue devrait être corrigé.

Exécuter des tests
-----

C'est maintenant que le vrai plaisir commence... et que la « voie rapide » se termine.

Pour qu'un correctif soit considéré pour inclusion dans le cœur de Drupal, il devra (a) ne pas briser de tests existants, et (b) fournir un test qui, sans le correctif, confirme que le problème existe.

[Retournons au commentaire no 32 du billet #2273889](https://www.drupal.org/project/drupal/issues/2273889#comment-12561748) et voyons si notre correctif brise quelque chose. Cliquer sur « PHP 7 & MySQL 5.5 23,209 pass, 17 fail » nous amènera à la [page des résultats de test](https://www.drupal.org/pift-ci-job/933418), qui à première vue semble indéchiffrable. Vous remarquerez que [notre changement en apparence simple au fichier PluralTranslatableMarkup.php](https://www.drupal.org/files/issues/2018-04-07/2273889-31-core-8.5.x-plural-index-no-test.patch) fait échouer plusieurs tests : HelpEmptyPageTest, EntityTypeTest...

Commençons par trouver le test le plus susceptible d'être directement lié à notre changement en cherchant sur la [page des résultats de test](https://www.drupal.org/pift-ci-job/933418) la chaîne « PluralTranslatableMarkupTest » (c'est le nom de la classe que nous avons changée, suivi du mot Test), ce qui montre qu'il échoue :

    Testing Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest
    .E

Nous devons trouver où se situe ce fichier, en tapant :

    cd /path/to/drupal8_core_dev_helper/drupal/core
    find . -name 'PluralTranslatableMarkupTest.php'

Cela nous indique qu'il est à ./tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php.

Comme nous avons un conteneur Docker prévisible, nous pouvons assez facilement exécuter ce test localement :

    cd /path/to/drupal8_core_dev_helper
    docker-compose exec drupal /bin/bash -c 'cd core && \
      ../vendor/bin/phpunit \
      ./tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php'

Vous devriez maintenant voir les résultats de test pour PluralTranslatableMarkupTest seulement :

    PHPUnit 6.5.7 by Sebastian Bergmann and contributors.

    Testing Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest
    .E                                                                  2 / 2 (100%)

    Time: 16.48 seconds, Memory: 6.00MB

    There was 1 error:

    1) Drupal\Tests\Core\StringTranslation\PluralTranslatableMarkupTest::testPluralTranslatableMarkupSerialization with data set #1 (2, 'plural 2')
    Error: Call to undefined method Mock_TranslationInterface_4be32af3::getStringTranslation()

    /var/www/html/core/lib/Drupal/Core/StringTranslation/PluralTranslatableMarkup.php:150
    /var/www/html/core/lib/Drupal/Core/StringTranslation/PluralTranslatableMarkup.php:121
    /var/www/html/core/tests/Drupal/Tests/Core/StringTranslation/PluralTranslatableMarkupTest.php:31

    ERRORS!
    Tests: 2, Assertions: 1, Errors: 1.

Comment corriger cela, et même _si_ ce sera corrigé, est une tout autre histoire, une histoire semée d'injection de dépendances, d'objets fictifs, de méthodes bouchons... Une aventure, en fait, plus qu'une histoire. Une aventure qui mérite d'être racontée, mais pas maintenant.
