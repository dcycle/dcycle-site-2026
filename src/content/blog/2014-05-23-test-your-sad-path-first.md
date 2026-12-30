---
title: Test your sad path first
translated_title: "Testez d'abord votre chemin malheureux"
id: 63
image: patent-us432742a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1400863194
tags:
  - blog
  - planet
permalink: /blog/63/test-your-sad-path-first/
redirect_from:
  - /blog/63/
  - /node/63/
---

<!-- lang: en -->

One of the techniques I use to make sure I write tests is to write them before I do anything else, which is known as test-driven development. If you develop your functionality before writing a test, in most cases you will never write the test to go with it, because you will be pressured to move on to new features.

I have found, though, that when writing tests, our team tends to think only about the happy path: what happens if everything goes according to plan.

Let me give an quick example: let's say you are developing a donation system for anonymous users to make donations on your site. The user story calls for a form where a donation amount can be entered before redirecting the user to the payment form. Using test-driven development and Drupal's Simpletest framework, we might start by writing something like this in our [site deployment module](/en/blog/44/what-site-deployment-module/)'s `.test` file:

    // @file mysite_deploy.test

    class MysiteDonate extends DrupalWebTestCase {

      ...

      public function testSite() {

        $edit = array(
          'amount' => 420,
        );
        ...
        $this->drupalPost('donate', $edit, 'Donate now!');
        ...
        $this->assertText('You are about to donate $420', 'The donation amount has been recorded');
      }

      ...
    }

When you first run this test it will fail, and your job as a developer will be to make this test pass. That's test-driven development.

The problem with this approach is that it only defines the happy path: what should happen when all goes according to plan. It makes no provision for the sad path: what happens if a user puts something other than a number? What happens if 0 is entered? These are known as sad paths, and most teams never think about them until they occur (human nature, I guess).

To make sure we think about the sad path, I start by making sure the right questions are asked during our Agile sprint planning sessions. In the case of the "donation" user story mentioned above, the following business questions should be asked during sprint planning:

 * What's the minimum donation? Obviously it should not be possible to donate $0, but is $0.01 OK?
 * Is there a maximum donation? Should the system bring you to the checkout page if you enter 1 billion dollars in the donation box?

Often, the client will not have thought of that, and will answer something like: sure there should be a minimum and a maximum, and we also want site administrators to be able to edit those. Let's say the team agrees on this (and the extra work it entails), the admin interface too should be tested.

Once the sprint planning session is over, I will start by writing the test based on business considerations above, and also integrating other sad paths I can think of, into my test.

Here is what our test might look like now, assuming we have a `setUp()` function which enables our [site deployment module](/en/blog/44/what-site-deployment-module/) and dependent features (including roles); and we are using the `loginAsRole()` method, [documented here](/en/blog/45/test-class-method-create-user-given-role/):

    // @file mysite_deploy.test

    class MysiteDonate extends DrupalWebTestCase {

      ...

      public function testSite() {

        // Manage minimum and maximum donation amounts.
        $this->drupalGet('admin/options');
        $this->assertText('Access denied', 'Non-admin users cannot access the configuration page');
        $this->loginAsRole('administrator');
        $edit = array(
          'minimum' => '50',
          'maximum' => $this->randomName(),
        );
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum and maximum donation amounts must be numeric');
        $edit['maximum'] = '40';
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum amount must be equal to or less than maximum donation amount');
        $edit['maximum'] = '30';
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum maximum donation amounts have been saved');
        $this->drupalLogout();

        // Make a donation, sad path
        $edit = array(
          'amount' => '<script>alert("hello!")</script>',
        );
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Donation amount must be numeric', 'Intercept non-numeric input.');
        $edit['amount'] = 29;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Thanks for your generosity, but we do not accept donations below $30.');
        $edit['amount'] = 41;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Wow, $41! Do not do this through our website, please contact us and we will discuss this over the phone.');

        // Make a donation, happy path
        $edit['amount'] = 30;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('You are about to donate $30', 'The donation amount has been recorded');
      }

      ...
    }

The above example is a much more complete portrait of what your site should do, and documenting everything in a failing test even before you or someone else starts coding ensures you don't forget validations and the like.

One interesting thing to note about our complete test is that sad paths actually take up _a lot_ more effort than the happy path. There are many advantages to thinking of them first:

 * The client can be involved in making business decisions which can affect the sad path.
 * The entire team (including the client) is made aware as early as possible about sad path considerations, and the extra work they entail.
 * Nothing is taken for granted as obvious: time is set aside for sad path development.
 * The sad path becomes an integral part of your user story which can be part of the demo. Often in Agile sprint reviews, if no one has ever thought of the sad path, only the happy path is demonstrated.
 * There is less technical debt associated with sad path development: you are less likely to get a panicked call from your client once your site goes live about getting dozens of 50 cent donations when the payment processor is taking a dollar in fees.
 * Your code will be more secure: you will think about how your system can be hacked and integrate hacking attempts (and the appropriate response) directly into your test.
 * You will be more confident putting a failing test on a feature branch and handing it to junior developers: they will be less likely to forget something.
 * Thinking of the sad path can make you reconsider how to define your features: a contact form or commenting system can seem trivial when you only think of the happy path. However, when you take into account how to deal with spam, you might decide to not allow comments at all, or to allow only authenticated users to post comments or use the contact form.

Note that as in all test-driven development, your test is not set in stone. It is like any other code: developers can modify it as long as they follow the spirit of your test. For example, maybe your config page is not `admin/option` but something else. Developers should feel that they own the test and can change it to fit the real system.

<!-- lang: fr -->

Une des techniques que j'utilise pour m'assurer d'écrire des tests est de les écrire avant de faire quoi que ce soit d'autre, ce qu'on appelle le développement piloté par les tests. Si vous développez votre fonctionnalité avant d'écrire un test, dans la plupart des cas vous n'écrirez jamais le test correspondant, parce qu'on vous pressera de passer à de nouvelles fonctionnalités.

J'ai toutefois constaté que, lorsqu'elle écrit des tests, notre équipe a tendance à ne penser qu'au chemin heureux : ce qui se passe si tout va comme prévu.

Voici un exemple rapide : disons que vous développez un système de dons permettant à des utilisateurs anonymes de faire des dons sur votre site. Le récit utilisateur demande un formulaire où l'on peut saisir le montant du don avant d'être redirigé vers le formulaire de paiement. Avec le développement piloté par les tests et le cadre Simpletest de Drupal, nous pourrions commencer par écrire quelque chose comme ceci dans le fichier `.test` de notre [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) :

    // @file mysite_deploy.test

    class MysiteDonate extends DrupalWebTestCase {

      ...

      public function testSite() {

        $edit = array(
          'amount' => 420,
        );
        ...
        $this->drupalPost('donate', $edit, 'Donate now!');
        ...
        $this->assertText('You are about to donate $420', 'The donation amount has been recorded');
      }

      ...
    }

La première fois que vous exécuterez ce test, il échouera, et votre travail de développeur sera de le faire réussir. C'est cela, le développement piloté par les tests.

Le problème de cette approche est qu'elle ne définit que le chemin heureux : ce qui devrait se passer lorsque tout va comme prévu. Elle ne prévoit rien pour le chemin malheureux : que se passe-t-il si un utilisateur saisit autre chose qu'un nombre? Que se passe-t-il si 0 est saisi? C'est ce qu'on appelle des chemins malheureux, et la plupart des équipes n'y pensent jamais avant qu'ils se produisent (la nature humaine, je suppose).

Pour nous assurer de penser au chemin malheureux, je commence par veiller à ce que les bonnes questions soient posées pendant nos séances Agile de planification de sprint. Dans le cas du récit utilisateur « don » mentionné ci-dessus, les questions d'affaires suivantes devraient être posées pendant la planification du sprint :

 * Quel est le don minimal? Évidemment, il ne devrait pas être possible de donner 0 $, mais est-ce que 0,01 $ convient?
 * Y a-t-il un don maximal? Le système devrait-il vous amener à la page de paiement si vous saisissez 1 milliard de dollars dans la case du don?

Souvent, le client n'y aura pas pensé, et répondra quelque chose comme : bien sûr, il devrait y avoir un minimum et un maximum, et nous voulons aussi que les administrateurs du site puissent les modifier. Disons que l'équipe s'entend là-dessus (et sur le travail supplémentaire que cela implique) : l'interface d'administration devrait elle aussi être testée.

Une fois la séance de planification terminée, je commence par écrire le test à partir des considérations d'affaires ci-dessus, en y intégrant aussi les autres chemins malheureux auxquels je peux penser.

Voici à quoi pourrait maintenant ressembler notre test, en supposant que nous avons une fonction `setUp()` qui active notre [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) et les features dont il dépend (y compris les rôles), et que nous utilisons la méthode `loginAsRole()`, [documentée ici](/fr/blogue/45/test-class-method-create-user-given-role/) :

    // @file mysite_deploy.test

    class MysiteDonate extends DrupalWebTestCase {

      ...

      public function testSite() {

        // Manage minimum and maximum donation amounts.
        $this->drupalGet('admin/options');
        $this->assertText('Access denied', 'Non-admin users cannot access the configuration page');
        $this->loginAsRole('administrator');
        $edit = array(
          'minimum' => '50',
          'maximum' => $this->randomName(),
        );
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum and maximum donation amounts must be numeric');
        $edit['maximum'] = '40';
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum amount must be equal to or less than maximum donation amount');
        $edit['maximum'] = '30';
        $this->drupalPost('admin/option', $edit, 'Save');
        $this->assertText('Minimum maximum donation amounts have been saved');
        $this->drupalLogout();

        // Make a donation, sad path
        $edit = array(
          'amount' => '<script>alert("hello!")</script>',
        );
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Donation amount must be numeric', 'Intercept non-numeric input.');
        $edit['amount'] = 29;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Thanks for your generosity, but we do not accept donations below $30.');
        $edit['amount'] = 41;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('Wow, $41! Do not do this through our website, please contact us and we will discuss this over the phone.');

        // Make a donation, happy path
        $edit['amount'] = 30;
        $this->drupalPost('donate', $edit, 'Donate now!');
        $this->assertText('You are about to donate $30', 'The donation amount has been recorded');
      }

      ...
    }

L'exemple ci-dessus est un portrait beaucoup plus complet de ce que votre site devrait faire, et tout documenter dans un test qui échoue, avant même que vous ou quelqu'un d'autre ne commenciez à coder, vous assure de ne pas oublier les validations et autres.

Une chose intéressante à noter au sujet de notre test complet est que les chemins malheureux demandent en fait _beaucoup_ plus d'effort que le chemin heureux. Il y a de nombreux avantages à y penser d'abord :

 * Le client peut participer aux décisions d'affaires qui touchent le chemin malheureux.
 * Toute l'équipe (y compris le client) est informée le plus tôt possible des considérations liées au chemin malheureux, et du travail supplémentaire qu'elles impliquent.
 * Rien n'est tenu pour évident : du temps est réservé au développement du chemin malheureux.
 * Le chemin malheureux devient une partie intégrante de votre récit utilisateur et peut faire partie de la démonstration. Souvent, dans les revues de sprint Agile, si personne n'a jamais pensé au chemin malheureux, seul le chemin heureux est démontré.
 * Il y a moins de dette technique associée au développement du chemin malheureux : vous risquez moins de recevoir, une fois votre site en ligne, un appel paniqué de votre client qui reçoit des dizaines de dons de 50 cents alors que le système de paiement prend un dollar de frais.
 * Votre code sera plus sécuritaire : vous penserez à la façon dont votre système peut être piraté et intégrerez des tentatives de piratage (et la réponse appropriée) directement dans votre test.
 * Vous serez plus à l'aise de mettre un test qui échoue dans une branche de fonctionnalité et de la confier à des développeurs débutants : ils risqueront moins d'oublier quelque chose.
 * Penser au chemin malheureux peut vous amener à revoir la définition de vos fonctionnalités : un formulaire de contact ou un système de commentaires peut sembler trivial lorsque vous ne pensez qu'au chemin heureux. Cependant, en tenant compte de la gestion des pourriels, vous pourriez décider de ne pas permettre de commentaires du tout, ou de ne permettre qu'aux utilisateurs authentifiés de publier des commentaires ou d'utiliser le formulaire de contact.

Notez que, comme dans tout développement piloté par les tests, votre test n'est pas coulé dans le béton. Il est comme tout autre code : les développeurs peuvent le modifier tant qu'ils en respectent l'esprit. Par exemple, votre page de configuration n'est peut-être pas `admin/option` mais autre chose. Les développeurs devraient sentir que le test leur appartient et qu'ils peuvent le changer pour l'adapter au système réel.
