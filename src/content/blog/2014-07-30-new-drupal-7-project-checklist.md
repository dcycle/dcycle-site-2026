---
title: New Drupal 7 project checklist
translated_title: "Liste de vérification pour un nouveau projet Drupal 7"
id: 66
created: 1406729425
tags:
  - blog
  - planet
permalink: /blog/66/new-drupal-7-project-checklist/
redirect_from:
  - /blog/66/
  - /node/66/
---

<!-- lang: en -->

I had this checklist documented internally, but I keep referring back to it so I'll make it available here in case anyone else needs it. The idea here is to document a minimum (not an ideal) set of modules and tasks which I do for almost all projects.

Questions to ask of a client at the project launch
--------------------------------------------------

 * Is your site bilingual? If so is there more than one domain? (if so, and you are exporting your languages as Features, your domain is exported with it. If your domains are different on different environments, you might want to use [language_domain](https://www.drupal.org/project/language_domains) to override the domains per environment)
 * What type of compatibility do you need: tablet, mobile, which versions of IE?
 * How do you see your post-launch support and core/module update contract?
 * Do you need SSL support?
 * What is your hosting arrangement?
 * Do you have a contact form?
 * What is your anti-spam method? Note that [CAPTCHA is no longer useful](http://www.popsci.com/article/technology/rip-captcha?src=SOC&dom=fb); I like [Mollom](https://mollom.com), but it's giving me more and more false positives with time. [Honeypot](https://www.drupal.org/project/honeypot) has given me good results as well.
 * Is WYSIWYG required? I strongly suggest [using Markdown instead](http://readwrite.com/2012/04/17/why-you-need-to-learn-markdown).
 * Confirm that all emails are sent in plain text, not HTML. If you're sending out HTML mail, [do it right](http://www.aweber.com/blog/email-marketing/plain-text-vs-html-email-2014.htm).
 * Do you need an on-site search utility? If so, some thought, and resources, need to go into it or it will be frustrating.
 * What kind of load do you expect on your site (anonymous and admin users)? This information can be used for load testing.
 * If you already have a site, should old paths of critical content map to paths on the new site?
 * Should users be allowed to create accounts (with spam considerations, and see if an admin should approve them).

[Sprint Zero](http://www.scrumalliance.org/community/articles/2013/september/what-is-sprint-zero): starting the project
---------------------------------

Here is what should get done in the first Agile sprint, aka Sprint Zero:

 * If you are using [continuous integration](http://blog.dcycle.com/blog/46/continuous-deployment-drupal-style), a Jenkins job for tracking the master branch: this job should fail if any test fails on the codebase, or if quality metrics ([code review](https://www.drupal.org/project/coder), for example, or [pdepend](http://pdepend.org) metrics) reach predefined thresholds.
 * A Jenkins job for pushing to dev. This is triggered by the first job if tests pass. It pushed the new code to the dev environment, and updates the dev environment's database. [The database is never cloned](http://blog.dcycle.com/blog/48/do-not-clone-database); rather, a [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module) is used.
 * An issue queue is set up and the client is given access to it, and training on how to use it.
 * A wiki is set up.
 * A dev environment is set up. This is where the code gets pushed automatically if all tests pass.
 * A prod environment is set up. This environment is normally updated manually after each end of sprint demo.
 * A git repo is set up with a basic Drupal site.
 * A custom module is set up in `sites/*/modules/custom`: this is where custom function go.
 * A [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module) in `sites/all/modules/custom`. All deployment-related code and dependencies go here. A [`.test`](http://blog.dcycle.com/blog/30/basic-test) file and an [`.install`](http://blog.dcycle.com/blog/65/basic-install-file-deployment-module) should be included.
 * A site development module is set up in `sites/*/modules/custom`, which is meant to contain all modules required or useful for development, as dependencies.
 * A custom theme is created.
 * An initial feature is created in `sites/*/modules/features`. This is where all your features will be added.
 * A "sites/*/modules/patches" folder is created (with a README.txt file, to make sure it goes into git). This is where core and contrib patches should go. Your site's maintainers should apply these patches when core or contrib modules are updated. Patch names here should include the node id and comment number on Drupal.org.

Basic module list (always used)
-------------------------------

 * [views](https://drupal.org/project/views)
 * [context](https://drupal.org/project/context)
 * [strongarm](https://drupal.org/project/strongarm)
 * admin_menu_toolbar (part of [admin_menu](https://drupal.org/project/admin_menu))
 * [markdown](https://drupal.org/project/markdown)
 * [transliteration](https://drupal.org/project/transliteration)
 * [globalredirect](https://drupal.org/project/globalredirect)
 * [redirect](https://drupal.org/project/redirect)
 * [config_builder](https://drupal.org/project/config_builder), almost always useful to create a single form allowing clients to change site variables.
 * [features](https://drupal.org/project/features)
 * [logintoboggan](https://drupal.org/project/logintoboggan)

Development modules (not enabled on production)
-----------------------------------------------

I normally create a custom development module with these as dependencies:

 * [diff](https://drupal.org/project/diff)
 * [devel](https://drupal.org/project/devel)
 * realistic_dummy_content_api (part of [realistic_dummy_content](https://drupal.org/project/realistic_dummy_content))
 * coder_review (part of [coder](https://drupal.org/project/coder))
 * context_ui (part of [context](https://drupal.org/project/context))
 * views_ui (part of [views](https://drupal.org/project/views))
 * [masquerade](https://drupal.org/project/masquerade)
 * [search_krumo](https://drupal.org/project/search_krumo)
 * [simpletest_turbo](https://drupal.org/project/simpletest_turbo)
 * devel_generate (part of [devel](https://drupal.org/project/devel))
 * config_builder_ui (part of [config_builder](https://drupal.org/project/config_builder))
 * [maillog](https://drupal.org/project/maillog), to keep track of sent email

I make sure this module is in my repo but it is not enabled unless used:

 * [devel_themer](https://drupal.org/project/devel_themer)

Experimental modules
--------------------------

 * [dcycle](https://www.drupal.org/project/dcycle), this is a module that is in active development, not ready for prime yet, but where I try to add all my code to help with testing, etc.

Multilingual modules
--------------------

 * [i18n](https://drupal.org/project/i18n)
 * [potx](https://drupal.org/project/potx)
 * [l10n_update](https://drupal.org/project/l10n_update)
 * [entity_translation](https://www.drupal.org/project/entity_translation) if you need the same node id to display in several languages. This is useful if you have references to nodes which should be translated.
 * [title](https://www.drupal.org/project/title) if you are using entity translations and your titles can be multilingual.

Launch checklist
----------------

 * Design a custom 404, error and maintenance page.
 * Path, alias and permalink strategy. (Might require [pathauto](https://drupal.org/project/pathauto).)
 * Think of adding revisions to content types to avoid clients losing their data.
 * Don't display errors on production.
 * Optimize CSS, JS and page caching.
 * Views should be cached.
 * System messages are properly themed.
 * Prevent very simple passwords.
 * [Using syslog instead of dblog](http://linuxdev.dk/blog/sending-drupal-log-enteries-syslog) on prod

In conclusion
-------------

Most shops, and most developers, have some sort of checklist like this. Mine is not any better or worse than most, but can be a good starting point. Another note: I've seen at least three Drupal teams try, and fail, to implement a "Drupal Starter kit for Company XYZ" and keep it under version control. The problem with that approach, as opposed to a checklist, is that it's not lightweight enough: it is a software product which needs maintenance, and after a while no one maintains it.

<!-- lang: fr -->

J'avais documenté cette liste à l'interne, mais je m'y reporte sans cesse, alors je la rends disponible ici au cas où quelqu'un d'autre en aurait besoin. L'idée est de documenter un ensemble minimal (et non idéal) de modules et de tâches que j'utilise dans presque tous les projets.

Questions à poser à un client au lancement du projet
--------------------------------------------------

 * Votre site est-il bilingue? Si oui, y a-t-il plus d'un domaine? (Si c'est le cas, et que vous exportez vos langues avec Features, votre domaine est exporté avec elles. Si vos domaines diffèrent selon l'environnement, vous voudrez peut-être utiliser [language_domain](https://www.drupal.org/project/language_domains) pour redéfinir les domaines par environnement)
 * De quel type de compatibilité avez-vous besoin : tablette, mobile, quelles versions d'IE?
 * Comment voyez-vous votre contrat de soutien après le lancement et de mise à jour du cœur et des modules?
 * Avez-vous besoin de la prise en charge de SSL?
 * Quelle est votre solution d'hébergement?
 * Avez-vous un formulaire de contact?
 * Quelle est votre méthode antipourriel? Notez que [CAPTCHA n'est plus utile](http://www.popsci.com/article/technology/rip-captcha?src=SOC&dom=fb); j'aime [Mollom](https://mollom.com), mais il me donne de plus en plus de faux positifs avec le temps. [Honeypot](https://www.drupal.org/project/honeypot) m'a aussi donné de bons résultats.
 * Un éditeur WYSIWYG est-il requis? Je suggère fortement d'[utiliser plutôt Markdown](http://readwrite.com/2012/04/17/why-you-need-to-learn-markdown).
 * Confirmez que tous les courriels sont envoyés en texte brut, pas en HTML. Si vous envoyez des courriels HTML, [faites-le bien](http://www.aweber.com/blog/email-marketing/plain-text-vs-html-email-2014.htm).
 * Avez-vous besoin d'un outil de recherche sur le site? Si oui, il faut y consacrer de la réflexion et des ressources, sinon ce sera frustrant.
 * Quel genre de charge attendez-vous sur votre site (utilisateurs anonymes et administrateurs)? Cette information peut servir aux tests de charge.
 * Si vous avez déjà un site, les anciens chemins du contenu essentiel devraient-ils correspondre à des chemins du nouveau site?
 * Les utilisateurs devraient-ils pouvoir créer des comptes (en tenant compte des pourriels, et en voyant si un administrateur doit les approuver)?

[Sprint zéro](http://www.scrumalliance.org/community/articles/2013/september/what-is-sprint-zero) : démarrer le projet
---------------------------------

Voici ce qui devrait être fait dans le premier sprint Agile, ou sprint zéro :

 * Si vous utilisez l'[intégration continue](http://blog.dcycle.com/blog/46/continuous-deployment-drupal-style), une tâche Jenkins pour suivre la branche master : cette tâche devrait échouer si un test échoue dans le code, ou si des mesures de qualité (celles de [code review](https://www.drupal.org/project/coder), par exemple, ou de [pdepend](http://pdepend.org)) atteignent des seuils prédéfinis.
 * Une tâche Jenkins pour pousser vers le développement. Elle est déclenchée par la première si les tests réussissent. Elle pousse le nouveau code vers l'environnement de développement, et met à jour la base de données de celui-ci. [La base de données n'est jamais clonée](http://blog.dcycle.com/blog/48/do-not-clone-database); on utilise plutôt un [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module).
 * Une file de billets est mise en place, et le client y reçoit un accès ainsi qu'une formation sur son utilisation.
 * Un wiki est mis en place.
 * Un environnement de développement est mis en place. C'est là que le code est poussé automatiquement si tous les tests réussissent.
 * Un environnement de production est mis en place. Cet environnement est normalement mis à jour manuellement après chaque démonstration de fin de sprint.
 * Un dépôt git est mis en place avec un site Drupal de base.
 * Un module sur mesure est mis en place dans `sites/*/modules/custom` : c'est là que vont les fonctions sur mesure.
 * Un [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module) dans `sites/all/modules/custom`. Tout le code et toutes les dépendances liés au déploiement vont ici. Un fichier [`.test`](http://blog.dcycle.com/blog/30/basic-test) et un [`.install`](http://blog.dcycle.com/blog/65/basic-install-file-deployment-module) devraient être inclus.
 * Un module de développement du site est mis en place dans `sites/*/modules/custom`; il est destiné à contenir, comme dépendances, tous les modules requis ou utiles pour le développement.
 * Un thème sur mesure est créé.
 * Une feature initiale est créée dans `sites/*/modules/features`. C'est là que toutes vos features seront ajoutées.
 * Un dossier « sites/*/modules/patches » est créé (avec un fichier README.txt, pour s'assurer qu'il entre dans git). C'est là que devraient aller les correctifs du cœur et des modules contrib. Les mainteneurs de votre site devraient appliquer ces correctifs lorsque le cœur ou les modules contrib sont mis à jour. Les noms des correctifs devraient inclure l'identifiant du nœud et le numéro du commentaire sur Drupal.org.

Liste de modules de base (toujours utilisés)
-------------------------------

 * [views](https://drupal.org/project/views)
 * [context](https://drupal.org/project/context)
 * [strongarm](https://drupal.org/project/strongarm)
 * admin_menu_toolbar (fait partie d'[admin_menu](https://drupal.org/project/admin_menu))
 * [markdown](https://drupal.org/project/markdown)
 * [transliteration](https://drupal.org/project/transliteration)
 * [globalredirect](https://drupal.org/project/globalredirect)
 * [redirect](https://drupal.org/project/redirect)
 * [config_builder](https://drupal.org/project/config_builder), presque toujours utile pour créer un formulaire unique permettant aux clients de changer des variables du site.
 * [features](https://drupal.org/project/features)
 * [logintoboggan](https://drupal.org/project/logintoboggan)

Modules de développement (non activés en production)
-----------------------------------------------

Je crée normalement un module de développement sur mesure ayant ces dépendances :

 * [diff](https://drupal.org/project/diff)
 * [devel](https://drupal.org/project/devel)
 * realistic_dummy_content_api (fait partie de [realistic_dummy_content](https://drupal.org/project/realistic_dummy_content))
 * coder_review (fait partie de [coder](https://drupal.org/project/coder))
 * context_ui (fait partie de [context](https://drupal.org/project/context))
 * views_ui (fait partie de [views](https://drupal.org/project/views))
 * [masquerade](https://drupal.org/project/masquerade)
 * [search_krumo](https://drupal.org/project/search_krumo)
 * [simpletest_turbo](https://drupal.org/project/simpletest_turbo)
 * devel_generate (fait partie de [devel](https://drupal.org/project/devel))
 * config_builder_ui (fait partie de [config_builder](https://drupal.org/project/config_builder))
 * [maillog](https://drupal.org/project/maillog), pour garder la trace des courriels envoyés

Je m'assure que ce module est dans mon dépôt, mais il n'est activé que s'il est utilisé :

 * [devel_themer](https://drupal.org/project/devel_themer)

Modules expérimentaux
--------------------------

 * [dcycle](https://www.drupal.org/project/dcycle), un module en développement actif, qui n'est pas encore prêt, mais où j'essaie d'ajouter tout mon code pour aider aux tests, etc.

Modules multilingues
--------------------

 * [i18n](https://drupal.org/project/i18n)
 * [potx](https://drupal.org/project/potx)
 * [l10n_update](https://drupal.org/project/l10n_update)
 * [entity_translation](https://www.drupal.org/project/entity_translation) si vous avez besoin que le même identifiant de nœud s'affiche en plusieurs langues. C'est utile si vous avez des références à des nœuds qui doivent être traduits.
 * [title](https://www.drupal.org/project/title) si vous utilisez entity translation et que vos titres peuvent être multilingues.

Liste de vérification pour le lancement
----------------

 * Concevoir des pages 404, d'erreur et de maintenance sur mesure.
 * Stratégie de chemins, d'alias et de permaliens. (Peut exiger [pathauto](https://drupal.org/project/pathauto).)
 * Penser à ajouter des révisions aux types de contenu pour éviter que les clients perdent leurs données.
 * Ne pas afficher les erreurs en production.
 * Optimiser le CSS, le JS et la mise en cache des pages.
 * Les vues devraient être mises en cache.
 * Les messages du système sont bien stylisés.
 * Empêcher les mots de passe très simples.
 * [Utiliser syslog au lieu de dblog](http://linuxdev.dk/blog/sending-drupal-log-enteries-syslog) en production

En conclusion
-------------

La plupart des agences, et la plupart des développeurs, ont une liste de ce genre. La mienne n'est ni meilleure ni pire que la plupart, mais peut être un bon point de départ. Autre remarque : j'ai vu au moins trois équipes Drupal essayer, sans succès, de mettre en place une « trousse de départ Drupal pour l'entreprise XYZ » et de la garder sous contrôle de version. Le problème de cette approche, par rapport à une liste de vérification, est qu'elle n'est pas assez légère : c'est un produit logiciel qui a besoin de maintenance et, après un certain temps, personne ne le maintient.
