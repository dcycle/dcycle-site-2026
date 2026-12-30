---
title:  "Verifying telephone numbers in Drupal"
translated_title: "Vérifier des numéros de téléphone dans Drupal"
id: 2022-04-19
image: patent-us1700840a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
  - planet
permalink: /blog/2022-04-19/phone-verification-drupal/
redirect_from:
  - /blog/2022-04-19/
  - /node/2022-04-19/
---

<!-- lang: en -->

When allowing users to input phone numbers in Drupal, you might want to make sure that they actually have access to the phone number they are using, rather than being allowed to input any random phone number.

In practice, when a user claims to have access to a phone number, we want to design a system that sends a one-time code to the user by SMS, and for the user to enter that code on our site, telling us that the user's phone number has been verified as belonging to them (or, rather, that they have access to incoming SMS messages).

In this article we will choose an SMS provider, introduce a series of modules which allow phone number verification, and make sure we store our provider API keys in a relatively secure way.

Choosing an SMS Framework gateway
-----

You will need to set up an account with a third-party provider of SMS services; this requires setting up an account and getting an API key, potentially a phone number and other API information.

Providers that can currently integrate into Drupal's [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework) (which we will will use) [are listed on the Gateways for SMS Framework page](https://www.drupal.org/node/2641028).

There are several, and I have only tested a single one, which works for me. However this article is not an indorsement of a particular service. You are encouraged to do your own research and find the one which is best for you.

In this example, we will use [Twilio](https://www.twilio.com). If you want to follow along, start by opening an account there and getting the following information at <https://console.twilio.com/> in the "account info" section:

* Account SID
* Auth token
* From number (this is a phone number in the format +15555555555)

Installation
-----

We will install and enable the following modules to set up phone number verification:

* [Mobile Number (mobile_number)](https://www.drupal.org/project/mobile_number)
* [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework)
* [Twilio SMS Integration (sms_twilio)](https://www.drupal.org/project/sms_twilio) _or the module corresponding to whichever provider you have chosen_.

Assuming you have a brand new working Drupal site and you opened an account with Twilio, you can install your modules in the standard Drupal way. In my tests SMS has a dependency on [Dynamic Entity Reference (dynamic_entity_reference)](https://www.drupal.org/project/dynamic_entity_reference) which needs to be explicitly required:

    composer require \
      drupal/mobile_number \
      drupal/sms_twilio \
      drupal/sms:^2.1@beta \
      drupal/dynamic_entity_reference
    drush en sms_twilio sms mobile_number sms_sendtophone -y
    drush cr

Field Configuration
-----

In this example we will add a Phone Number field to user profile pages; this can be done by logging in as user 1 (`drush uli` will give you a link), going to `/admin/config/people/accounts/fields/add-field`, selecting a new field of type "Mobile Number" (**not** "Telephone number") with the label "Phone Number" (machine name field_phone_number),

In the field settings page, you can check "Yes, only verified numbers" in the "Unique" section, then click "Save field settings".

In the following page, you can select "Required" in the "Verification" section.

Finally click "Save settings".

SMS gateway configuration
-----

We now need to tell Mobile Number to use the SMS gateway (and in our example Twilio) to send SMS messages to phone numbers.

Visit `/admin/config/smsframework/gateways/add` and select the gateway "Twilio". Name it "My Gateway" (**the name is important for the "Securing Twilio API information" step, below**), then save. New fields will appear allowing you to enter API information from Twilio. **I recommend not entering the information here for security purposes.** In the "Account SID", "Auth token" and "From number" fields, you can enter "See unversioned settings.php".

Save your settings.

Securing Twilio API information by keeping it out of version control
-----

Any API information is sensitive. I think these should never be in code, or in your database.

If they're in code, any person with even read-only access to your codebase; or indeed any person with access to any of your continuous integration platforms, will have immediate access to your full Twilio account.

If the API info is in your database, you run the risk of future developers doing a non-sanitized database dump of your production database for local development for an unrelated feature, then leaving that database lying around on their non-encrypted computer, which they will eventually forget at a Dunkin' Donuts.

As with any sensitive information, these should be in in an unversioned settings file or environment variable. In this example we'll use an unversioned settings file.

Depending on your setup, this can be either the `./sites/default/settings.php` file itself, which is often unversioned. If you are using a codebase where `./sites/default/settings.php` is versioned, such as Acquia, you might want to include reference to a separate unversioned file therein, something like:

    if (file_exists('/path/to/unversioned/directory/unversioned.php')) {
      require('/path/to/unversioned/directory/local-settings/unversioned.php');
    }

We use such an approach in the [Dcycle Drupal Starterkit project](https://github.com/dcycle/starterkit-drupalsite).

So in your unversioned code, you can enter this information:

    $config['sms.gateway.my_gateway']['settings'] = [
      'account_sid' => 'MY_ACCOUNT_SID',
      'auth_token' => 'MY_AUTH_TOKEN',
      'from' => '+15555555555',
    ];

(Of course, enter your own information instead of the dummy information provided in the example.)

Setting the fallback gateway
-----

Now go to /admin/config/smsframework/settings and set the fallback logger to My Gateway, and save.

Testing the system
-----

Now you can go to `/user/1/edit` and enter your phone number in the Phone Number field, the click "Send verification code".

If you receive a verification code by SMS on your phone, congratulations! Otherwise, happy debugging!

Caveat: administrators always bypass phone number verification
-----

Mobile Number defines a permission allowing certain roles to bypass verification; and since administrators, including user 1, always have all permissions, all administrators will be able to enter unverified phone numbers anywhere.

Resources
-----

* [Mobile Number (mobile_number)](https://www.drupal.org/project/mobile_number)
* [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework)
* [Gateways for SMS Framework page, Drupal.org, last updated on 5 June 2021](https://www.drupal.org/node/2641028)
* [Twilio](https://www.twilio.com)
* [Twilio SMS Integration (sms_twilio)](https://www.drupal.org/project/sms_twilio)

<!-- lang: fr -->

Lorsque vous permettez aux utilisateurs de saisir des numéros de téléphone dans Drupal, vous voulez peut-être vous assurer qu'ils ont réellement accès au numéro qu'ils utilisent, plutôt que de leur permettre de saisir n'importe quel numéro au hasard.

En pratique, lorsqu'un utilisateur affirme avoir accès à un numéro de téléphone, nous voulons concevoir un système qui lui envoie un code à usage unique par SMS, et que l'utilisateur saisisse ce code sur notre site, ce qui nous indique que le numéro de téléphone a été vérifié comme lui appartenant (ou, plutôt, qu'il a accès aux messages SMS entrants).

Dans cet article, nous choisirons un fournisseur de SMS, présenterons une série de modules qui permettent la vérification de numéros de téléphone, et nous assurerons de stocker les clés d'API de notre fournisseur de façon relativement sécuritaire.

Choisir une passerelle SMS Framework
-----

Vous devrez ouvrir un compte auprès d'un fournisseur tiers de services SMS; il faut pour cela créer un compte et obtenir une clé d'API, et possiblement un numéro de téléphone et d'autres renseignements pour l'API.

Les fournisseurs qui peuvent actuellement s'intégrer au module [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework) de Drupal (que nous utiliserons) [sont listés sur la page Gateways for SMS Framework](https://www.drupal.org/node/2641028).

Il y en a plusieurs, et je n'en ai testé qu'un seul, qui fonctionne pour moi. Toutefois, cet article n'est pas une recommandation d'un service en particulier. Je vous encourage à faire vos propres recherches et à trouver celui qui vous convient le mieux.

Dans cet exemple, nous utiliserons [Twilio](https://www.twilio.com). Si vous voulez suivre, commencez par y ouvrir un compte et obtenez les renseignements suivants à <https://console.twilio.com/>, dans la section « account info » :

* Account SID
* Auth token
* From number (il s'agit d'un numéro de téléphone au format +15555555555)

Installation
-----

Nous installerons et activerons les modules suivants pour mettre en place la vérification de numéros de téléphone :

* [Mobile Number (mobile_number)](https://www.drupal.org/project/mobile_number)
* [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework)
* [Twilio SMS Integration (sms_twilio)](https://www.drupal.org/project/sms_twilio) _ou le module correspondant au fournisseur que vous avez choisi_.

En supposant que vous avez un tout nouveau site Drupal fonctionnel et un compte chez Twilio, vous pouvez installer vos modules de la façon habituelle dans Drupal. Dans mes tests, SMS dépend de [Dynamic Entity Reference (dynamic_entity_reference)](https://www.drupal.org/project/dynamic_entity_reference), qui doit être requis explicitement :

    composer require \
      drupal/mobile_number \
      drupal/sms_twilio \
      drupal/sms:^2.1@beta \
      drupal/dynamic_entity_reference
    drush en sms_twilio sms mobile_number sms_sendtophone -y
    drush cr

Configuration du champ
-----

Dans cet exemple, nous ajouterons un champ de numéro de téléphone aux pages de profil des utilisateurs; cela peut se faire en vous connectant en tant qu'utilisateur 1 (`drush uli` vous donnera un lien), en allant à `/admin/config/people/accounts/fields/add-field`, et en sélectionnant un nouveau champ de type « Mobile Number » (et **non** « Telephone number ») avec l'étiquette « Phone Number » (nom machine field_phone_number),

Sur la page des paramètres du champ, vous pouvez cocher « Yes, only verified numbers » dans la section « Unique », puis cliquer sur « Save field settings ».

Sur la page suivante, vous pouvez sélectionner « Required » dans la section « Verification ».

Enfin, cliquez sur « Save settings ».

Configuration de la passerelle SMS
-----

Nous devons maintenant indiquer à Mobile Number d'utiliser la passerelle SMS (et, dans notre exemple, Twilio) pour envoyer des messages SMS aux numéros de téléphone.

Visitez `/admin/config/smsframework/gateways/add` et sélectionnez la passerelle « Twilio ». Nommez-la « My Gateway » (**le nom est important pour l'étape « Sécuriser les renseignements de l'API de Twilio », plus bas**), puis enregistrez. De nouveaux champs apparaîtront, qui vous permettent de saisir les renseignements de l'API de Twilio. **Je recommande de ne pas saisir ces renseignements ici, pour des raisons de sécurité.** Dans les champs « Account SID », « Auth token » et « From number », vous pouvez inscrire « See unversioned settings.php ».

Enregistrez vos paramètres.

Sécuriser les renseignements de l'API de Twilio en les gardant hors du contrôle de version
-----

Tout renseignement d'API est sensible. À mon avis, il ne devrait jamais être dans le code ni dans votre base de données.

S'il est dans le code, toute personne ayant un accès même en lecture seule à votre code, ou en fait toute personne ayant accès à l'une de vos plateformes d'intégration continue, aura un accès immédiat à la totalité de votre compte Twilio.

Si les renseignements d'API sont dans votre base de données, vous courez le risque qu'un futur développeur fasse une copie non assainie de votre base de données de production pour le développement local d'une fonctionnalité sans rapport, puis laisse traîner cette base de données sur son ordinateur non chiffré, qu'il finira par oublier dans un Dunkin' Donuts.

Comme tout renseignement sensible, ceux-ci devraient se trouver dans un fichier de paramètres non versionné ou une variable d'environnement. Dans cet exemple, nous utiliserons un fichier de paramètres non versionné.

Selon votre configuration, il peut s'agir du fichier `./sites/default/settings.php` lui-même, qui est souvent non versionné. Si votre code est dans un environnement où `./sites/default/settings.php` est versionné, comme chez Acquia, vous pourriez y inclure une référence à un fichier non versionné distinct, par exemple :

    if (file_exists('/path/to/unversioned/directory/unversioned.php')) {
      require('/path/to/unversioned/directory/local-settings/unversioned.php');
    }

Nous utilisons cette approche dans le [projet Dcycle Drupal Starterkit](https://github.com/dcycle/starterkit-drupalsite).

Dans votre code non versionné, vous pouvez donc saisir ces renseignements :

    $config['sms.gateway.my_gateway']['settings'] = [
      'account_sid' => 'MY_ACCOUNT_SID',
      'auth_token' => 'MY_AUTH_TOKEN',
      'from' => '+15555555555',
    ];

(Bien sûr, saisissez vos propres renseignements au lieu des renseignements fictifs fournis dans l'exemple.)

Définir la passerelle de repli
-----

Allez maintenant à /admin/config/smsframework/settings, choisissez My Gateway comme passerelle de repli (fallback), et enregistrez.

Tester le système
-----

Vous pouvez maintenant aller à `/user/1/edit` et saisir votre numéro de téléphone dans le champ Phone Number, puis cliquer sur « Send verification code ».

Si vous recevez un code de vérification par SMS sur votre téléphone, félicitations! Sinon, bon débogage!

Mise en garde : les administrateurs contournent toujours la vérification du numéro de téléphone
-----

Mobile Number définit une permission qui autorise certains rôles à contourner la vérification; et comme les administrateurs, y compris l'utilisateur 1, ont toujours toutes les permissions, tous les administrateurs pourront saisir des numéros de téléphone non vérifiés n'importe où.

Ressources
-----

* [Mobile Number (mobile_number)](https://www.drupal.org/project/mobile_number)
* [SMS Framework (smsframework)](https://www.drupal.org/project/smsframework)
* [Page Gateways for SMS Framework, Drupal.org, dernière mise à jour le 5 juin 2021](https://www.drupal.org/node/2641028)
* [Twilio](https://www.twilio.com)
* [Twilio SMS Integration (sms_twilio)](https://www.drupal.org/project/sms_twilio)
