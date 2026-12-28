---
title: What is content? What is configuration?
translated_title: "Qu'est-ce que le contenu? Qu'est-ce que la configuration?"
author: admin
id: 83
created: 1417619932
tags:
  - blog
  - planet
permalink: /blog/83/what-content-what-configuration/
redirect_from:
  - /blog/83/
  - /node/83/
---

<!-- lang: en -->

What is content? What is configuration? At first glance, the question seems simple, almost quaint, the kind one finds oneself patiently answering for the benefit of Drupal novices: content is usually information like nodes and taxonomy terms, while  content types, views and taxonomy vocabularies are usually configuration.

Content lives in the database of each environment, we say, while configuration is exportable via Features or other mechanisms and should live in the Git repo (this has been called code-driven development).

Still, a definition of content and configuration is naggingly elusive: why "usually"? Why are there so many edge cases? We're engineers, we need precision! I often feel like I'm trying to define what a bird is: every child knows what a bird is, but it's hard to define it. Ostriches can't fly; platypuses lay eggs but aren't birds.

Why the distinction?
--------------------

I recently saw an interesting comment titled "[A heretic speaks](http://agaric.com/comment/1499#comment-1499)" on a blog post about code-driven development. It sums up some of the uneasiness about the place of configuration in Drupal: "Drupal was built primarily with site builders in mind, and this is one reason [configuration] is in the database".

In effect, the primary distinction in Drupal is between code (Drupal core and config), and the database, which contains content types, nodes, and everything else.

As more complex sites were being built, a new distinction had to be made between two types of information in the database: configuration and content. This was required to allow development in a dev-stage-production workflow where _features_ being developed outside of a production site could be deployed to production without squashing the database (and existing comments, nodes, _and the like_). We needed to move those features into code and we called them "configuration".

Thus the [features](https://www.drupal.org/project/features) module was born, allowing views, content types, and vocabularies (but not nodes and taxonomy terms) to be developed outside of the database, and then deployed into production.

Drupal 8's [config management system](http://blog.dcycle.com/blog/68/approach-code-driven-development-drupal-8) takes that one step further by providing a mature, central API to deal with this.

The devil is in the details
---------------------------

This is all fine and good, but edge cases soon begin to arise:

 * What about an "About us" page? It's a menu item (deployable) linking to a node (content). Is it config? Is it content?
 * What about a "Social media" menu and its menu items? We want a Facebook link to be deployable, but we don't want to hard-code the actual link to our client's Facebook page (which _feels_ like content) -- we probably don't even know what that link is during development.
 * What about a block whose placement is known, but whose content is not? Is this content? Is it configuration?
 * What about a view which references a taxonomy term id in a hard-coded filter. We can export the view, but the taxonomy term has an incremental ID ans is not guaranteed to work on all environments.

The wrong answer to any of these questions can lead to a misguided development approach which will come back to haunt you afterward. You might wind up using [incremental IDs in your code](http://blog.dcycle.com/blog/50/do-not-use-incremental-ids-your-code) or deploying something as configuration which is, in fact, content.

Defining our terms
------------------

At the risk of irking you, dear reader, I will suggest doing away with the terms "content" and "configuration" for our purposes: they are just too vague. Because we want a formal definition with no edge cases, I propose that we use these terms instead (we'll look at each in detail a bit further on):

 * **Code**: this is what our deliverable is for a given project. It should be testable, versioned, and deployable to any number of environments.
 * **Data**: this is whatever is potentially different on each environment to which our code is deployed. One example is comments: On a dev environment, we might generate thousands of dummy comments for theming purposes, but on prod there might be a few dozen only.
 * **Placeholder content**: this is any data which should be created as part of the installation process, meant to be changed later on.

Code
----

This is what our deliverable is _for a given project_. This is important. There is no single answer. Let's take the following examples:

 * If I am a contributor to the [Views](https://www.drupal.org/project/views) contrib project, my _deliverable_ is _a system which allows users to create views in the database_. In this case I will not export many particular views.

 * For another project, my deliverable may be _a website which contains a set number of lists (views)_. In this case I may use [features](https://www.drupal.org/project/features) (D7) or [config management](http://blog.dcycle.com/blog/68/approach-code-driven-development-drupal-8) (D8) to export all the views my client asked for. Furthermore, I may enable views_ui (the Views User interface) only on my development box, and disable it on production.

 * For a third project, my deliverable may a website with a number of set views, _plus the ability for the client to add new ones_. In this only certain views will be in code, and I will enable the views UI as a dependency of my [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module). The views my client creates on production will be data.

Data
----

A few years ago, I took a step back from my day-to-day Drupal work and thought about what my main pain points were and how to do away with them. After consulting with colleagues, looking at bugs which took longest to fix, and looking at major sources of regressions, I realized that the one thing all major pain points had in common were our deployment techniques.

It struck me that [cloning the database from production to development was wrong](http://blog.dcycle.com/blog/48/do-not-clone-database). Relying on production data to do development is sloppy and will cause problems. It is better to invest in [realistic dummy content](https://www.drupal.org/project/realistic_dummy_content) and a good [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module), allowing the standardized deployment of an environment in a few minutes from any commit.

Once we remove data from the development equation in this way, it is easier to define what data is: anything which can differ from one environment to the next without overriding a feature.

Furthermore, I like to think of _production_ as just another environment, there is nothing special about it.

A new view or content type created on production outside of our development cycle resides on the database, is never used during the course of development, and is therefore data.

Nodes and taxonomy terms are data.

What about a view which is deployed through features and later changed on another environment? That's a tough one, I'll get to it (See _Overriden features_, below).

Placeholder content
-------------------

Let's get back to our "About us" page. Three components are involved here:

 * The menu which contains the "About us" menu item. These types of menus are generally deployable, so let's call them code.
 * The "About us" node itself which has an incremental `nid` which can be different on each environment. On some environments it might not even exist.
 * The "About us" menu item, which should link to the node.

Remember: we are not cloning the production database, so the "About us" does not exist anywhere. For situations such as this, I will suggest the use of Placeholder content.

For sake of argument, let's define our _deliverable_ for this sample project as follows:

    "Define an _About us_ page which is modifiable".

We might be tempted to figure out a way to assign a unique ID to our "About us" node to make it deployable, and devise all kinds of techniques to make sure it cannot be deleted or overridden.

I have an approach which I consider more logical for these situations:

First, in my [site deployment module](http://blog.dcycle.com/blog/44/what-site-deployment-module)'s `hook_update_N()`, create the node and the menu item, bypassing features entirely. Something like:

    function mysite_deploy_update_7023() {
      $node = new stdClass();
      $node->title = 'About us';
      $node->body[LANGUAGE_NONE][0]['format'] = 'filtered_html';
      $node->body[LANGUAGE_NONE][0]['value'] = 'Lorem ipsum...';
      $node->type = 'page';
      node_object_prepare($node);
      $node->uid = 1;
      $node->status = 1;
      $node->promote = 0;
      node_save($node);

      $menu_item = array(
        'link_path' => 'node/' . $node->nid,
        'link_title' => 'About us',
        'menu_name' => 'my-existing-menu-exported-via-features',
      );

      menu_link_save($item);
    }

If you wish, you can also implement [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) in your custom module, to check that the About us page has not been accidentally deleted, that the menu item exists and points to a valid path.

What are the advantages of placeholder content?

 * It is deployable in a standard manner: any environment can simply run `drush updb -y` and the placeholder content will be deployed.
 * It can be changed without rendering your features (D7) or configuration (D8) overriden. This is a good thing: if our incremental deployment script calls [`features_revert()`](http://drupalcontrib.org/api/drupal/contributions!features!features.module/function/features_revert/7) or `drush fra -y` (D7) or `drush cim -y` (D8), all changes to features are deleted. We do not want changes made to our placeholder content to be deleted.
 * It can be easily tested. All we need to do is make sure our site deployment module's [`hook_install()` calls all `hook_update_N()`s](http://blog.dcycle.com/blog/65/basic-install-file-deployment-module); then we can enable our site deployment module [within our simpletest](http://blog.dcycle.com/blog/30/basic-test), and run any tests we want against a known good starting point.

Overriden features
------------------

Although it is easy to override features on production, I would not recommend it. It is important to define with your client and your team what is code and what is data. Again, this depends on the project.

When a feature gets overridden, it is a symptom that someone does not understand the process. Here are a few ways to mitigate this:

 * Make sure your features are reverted (D7) or your configuration is imported (D8) as part of your deployment process, and [automate that process](http://blog.dcycle.com/blog/46/continuous-deployment-drupal-style) with a continuous integration server. That way, if anyone overrides a feature on a production, it won't stay overridden long.
 * Limit administrator permissions so that only user 1 can override features (this can be more trouble than it's worth though).
 * Implement [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) to check for overridden features, warning you on the environment's dashboard if a feature has been overridden.

Some edge cases
---------------

Now, with our more rigorous approach, how do our edge cases fare?

**Social media menu and items**: Our deliverable here is the existence of a social media menu with two items (twitter and facebook), but whose links can be changed at any time on production without triggering an overridden feature. For this I would use placeholder content. Still, we need to theme each button separately, and our css does not know the incremental IDs of the menu items we are creating. I have successfully used the [menu attributes](https://www.drupal.org/project/menu_attributes) module to associate classes to menu items, allowing easy theming. Here is an example, assuming `menu_attributes` exists and `menu-social` has been exported as a feature.

    /**
     * Add facebook and twitter menu items
     */
    function mysite_deploy_update_7117() {
      $item = array(
        'link_path' => 'http://twitter.com',
        'link_title' => 'Twitter',
        'menu_name' => 'menu-social',
        'options' => array(
          'attributes' => array(
            'class' => 'twitter',
          )
        )
      );
      menu_link_save($item);
      $item = array(
        'link_path' => 'http://facebook.com',
        'link_title' => 'Facebook',
        'menu_name' => 'menu-social',
        'options' => array(
          'attributes' => array(
            'class' => 'facebook',
          )
        )
      );
      menu_link_save($item);
    }

The above code creates the menu items linking to Facebook and Twitter home pages, so that content editors can put in the correct links directly on production when they have them.

Placeholder content is just like regular data but it's created as part of the deployment process, as a service to the webmaster.

**A block whose placement is known, but whose content is not**. It may be tempting to use the [box](http://drupal.org/project/box) module which makes blocks exportable with feature. But in this case the block is more like placeholder content, so it should be deployed outside of features. And if you create your block programmatically, its id is incremental and it cannot be deployed with [context](https://www.drupal.org/project/context), but should be placed in a region directly, again, programmatically in a hook_update_N().

Another approach here is to create a content type and a view with a block display, fetching the last published node of that content type and displaying it at the right place. If you go that route (which seems a bit overengineered to me), you can then place your block with the context module and export it via features.

**A view which references a taxonomy term id in its filter**: If a view requires access to a taxonomy term nid, then perhaps taxonomy is the wrong tool here. Taxonomy terms are data, they can be deleted, their names can be changed. It is not a good idea for a view to reference a specific taxonomy term. (Your view can use taxonomy terms for contextual filters without a problem, but we don't want to hard-code a specific term in a non-contextual filter -- See [this issue](https://github.com/alberto56/dcyclesite/issues/3) for an example of how I learned this the hard way, I'll get around to fixing that soon...).

For this problem I would suggest rethinking our use of a taxonomy term. Rather I would define a select field with a set number of options (with defined keys and values). These are deployable and guaranteed to not change without triggering a features override. Thus, our views can safely use them. If you are implementing this change on an existing site, you will need to update all nodes from the old to the new technique in a hook_update_N() -- and probably add an automated test to make sure you're updating the data correctly. This is one more reason to think things through properly at the onset of your project, not midway through.

In conclusion
-------------

Content and configuration are hard to define, I prefer the following definitions:

 * **Code**: deployable, deliverable, versioned, tested piece of software.
 * **Data**: anything which can differ from one environment to the next.
 * **Placeholder content**: any data which should be created as part of the deployment process.

In my experience, what fits in each category _depends on each project_. Defining these with your team as part of your sprint planning will allow you create a system with less edge cases.

<!-- lang: fr -->

Qu'est-ce que le contenu? Qu'est-ce que la configuration? À première vue, la question semble simple, presque naïve, du genre de celles auxquelles on répond patiemment pour les novices de Drupal : le contenu est habituellement de l'information comme les nœuds et les termes de taxonomie, alors que les types de contenu, les vues et les vocabulaires de taxonomie sont habituellement de la configuration.

Le contenu vit dans la base de données de chaque environnement, disons-nous, alors que la configuration peut être exportée avec Features ou d'autres mécanismes et devrait vivre dans le dépôt Git (c'est ce qu'on appelle le développement piloté par le code).

Pourtant, une définition du contenu et de la configuration nous échappe obstinément : pourquoi « habituellement »? Pourquoi y a-t-il tant de cas limites? Nous sommes des ingénieurs, il nous faut de la précision! J'ai souvent l'impression d'essayer de définir ce qu'est un oiseau : tous les enfants savent ce qu'est un oiseau, mais il est difficile de le définir. Les autruches ne volent pas; les ornithorynques pondent des œufs mais ne sont pas des oiseaux.

Pourquoi cette distinction?
--------------------

J'ai récemment vu un commentaire intéressant intitulé « [A heretic speaks](http://agaric.com/comment/1499#comment-1499) » (un hérétique parle) sur un article de blogue traitant du développement piloté par le code. Il résume une partie du malaise quant à la place de la configuration dans Drupal : « Drupal a été construit d'abord pour les constructeurs de sites, et c'est une des raisons pour lesquelles [la configuration] est dans la base de données ».

En effet, la distinction première dans Drupal est entre le code (le cœur de Drupal et la configuration) et la base de données, qui contient les types de contenu, les nœuds et tout le reste.

À mesure qu'on construisait des sites plus complexes, il a fallu faire une nouvelle distinction entre deux types d'information dans la base de données : la configuration et le contenu. C'était nécessaire pour permettre un flux de travail dev-stage-production, où des _fonctionnalités_ développées à l'extérieur d'un site de production pouvaient être déployées en production sans écraser la base de données (ni les commentaires et nœuds existants, _et ainsi de suite_). Il fallait déplacer ces fonctionnalités dans le code, et nous les avons appelées « configuration ».

C'est ainsi qu'est né le module [features](https://www.drupal.org/project/features), qui permet de développer des vues, des types de contenu et des vocabulaires (mais pas des nœuds ni des termes de taxonomie) à l'extérieur de la base de données, puis de les déployer en production.

Le [système de gestion de configuration](http://blog.dcycle.com/blog/68/approach-code-driven-development-drupal-8) de Drupal 8 va un peu plus loin en fournissant une API centrale et mature pour s'en occuper.

Le diable est dans les détails
---------------------------

Tout cela est bien beau, mais des cas limites apparaissent vite :

 * Que dire d'une page « À propos de nous »? C'est un élément de menu (déployable) lié à un nœud (contenu). Est-ce de la configuration? Est-ce du contenu?
 * Que dire d'un menu « Médias sociaux » et de ses éléments? Nous voulons qu'un lien Facebook soit déployable, mais nous ne voulons pas coder en dur le lien vers la page Facebook de notre client (qui _semble_ être du contenu) -- nous ne connaissons probablement même pas ce lien pendant le développement.
 * Que dire d'un bloc dont l'emplacement est connu, mais pas le contenu? Est-ce du contenu? Est-ce de la configuration?
 * Que dire d'une vue qui fait référence à l'identifiant d'un terme de taxonomie dans un filtre codé en dur? Nous pouvons exporter la vue, mais le terme de taxonomie a un identifiant incrémentiel, et rien ne garantit qu'il fonctionnera dans tous les environnements.

La mauvaise réponse à l'une de ces questions peut mener à une approche de développement malavisée qui reviendra vous hanter. Vous pourriez finir par utiliser des [identifiants incrémentiels dans votre code](http://blog.dcycle.com/blog/50/do-not-use-incremental-ids-your-code) ou par déployer comme configuration quelque chose qui est, en fait, du contenu.

Définir nos termes
------------------

Au risque de vous agacer, cher lecteur, je suggérerai d'abandonner les termes « contenu » et « configuration » pour nos besoins : ils sont tout simplement trop vagues. Comme nous voulons une définition formelle sans cas limites, je propose d'utiliser plutôt ces termes (nous verrons chacun en détail un peu plus loin) :

 * **Code** : c'est notre livrable pour un projet donné. Il devrait être testable, versionné, et déployable dans un nombre quelconque d'environnements.
 * **Données** : c'est tout ce qui est potentiellement différent dans chaque environnement où notre code est déployé. Les commentaires en sont un exemple : dans un environnement de développement, nous pourrions générer des milliers de commentaires factices pour travailler le thème, mais en production il pourrait n'y en avoir que quelques dizaines.
 * **Contenu provisoire** : ce sont toutes les données qui devraient être créées pendant le processus d'installation et qui sont destinées à être changées plus tard.

Code
----

C'est notre livrable _pour un projet donné_. C'est important. Il n'y a pas de réponse unique. Prenons les exemples suivants :

 * Si je contribue au projet contrib [Views](https://www.drupal.org/project/views), mon _livrable_ est _un système qui permet aux utilisateurs de créer des vues dans la base de données_. Dans ce cas, je n'exporterai pas beaucoup de vues particulières.

 * Pour un autre projet, mon livrable peut être _un site web qui contient un nombre défini de listes (vues)_. Dans ce cas, je peux utiliser [features](https://www.drupal.org/project/features) (D7) ou la [gestion de configuration](http://blog.dcycle.com/blog/68/approach-code-driven-development-drupal-8) (D8) pour exporter toutes les vues demandées par mon client. De plus, je peux n'activer views_ui (l'interface utilisateur de Views) que sur ma machine de développement, et la désactiver en production.

 * Pour un troisième projet, mon livrable peut être un site web avec un certain nombre de vues définies, _plus la possibilité pour le client d'en ajouter de nouvelles_. Dans ce cas, seules certaines vues seront dans le code, et j'activerai l'interface de Views comme dépendance de mon [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module). Les vues que mon client crée en production seront des données.

Données
----

Il y a quelques années, j'ai pris du recul par rapport à mon travail quotidien avec Drupal et réfléchi à mes principaux points de friction et à la façon de les éliminer. Après avoir consulté des collègues et examiné les bogues les plus longs à corriger et les principales sources de régressions, j'ai réalisé que la seule chose que tous les grands points de friction avaient en commun était nos techniques de déploiement.

Il m'est apparu que [cloner la base de données de la production vers le développement était une erreur](http://blog.dcycle.com/blog/48/do-not-clone-database). S'appuyer sur des données de production pour faire du développement est négligent et causera des problèmes. Il vaut mieux investir dans du [contenu factice réaliste](https://www.drupal.org/project/realistic_dummy_content) et un bon [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module), ce qui permet le déploiement standardisé d'un environnement en quelques minutes à partir de n'importe quel commit.

Une fois les données ainsi retirées de l'équation du développement, il est plus facile de définir ce que sont les données : tout ce qui peut différer d'un environnement à l'autre sans modifier (override) une feature.

De plus, j'aime voir la _production_ comme un environnement parmi d'autres; elle n'a rien de spécial.

Une nouvelle vue ou un nouveau type de contenu créé en production, à l'extérieur de notre cycle de développement, se trouve dans la base de données, n'est jamais utilisé au cours du développement, et constitue donc des données.

Les nœuds et les termes de taxonomie sont des données.

Et une vue déployée avec features puis changée dans un autre environnement? C'est un cas difficile, j'y viendrai (voir _Features modifiées_, plus bas).

Contenu provisoire
-------------------

Revenons à notre page « À propos de nous ». Trois composants entrent en jeu ici :

 * Le menu qui contient l'élément « À propos de nous ». Ce type de menu est généralement déployable; appelons-le donc du code.
 * Le nœud « À propos de nous » lui-même, qui a un `nid` incrémentiel pouvant être différent dans chaque environnement. Dans certains environnements, il pourrait même ne pas exister.
 * L'élément de menu « À propos de nous », qui devrait être lié au nœud.

Rappelez-vous : nous ne clonons pas la base de données de production; la page « À propos de nous » n'existe donc nulle part. Pour des situations comme celle-ci, je suggère d'utiliser du contenu provisoire.

Pour les besoins de la discussion, définissons ainsi notre _livrable_ pour ce projet d'exemple :

    "Define an _About us_ page which is modifiable".

Nous pourrions être tentés de trouver une façon d'attribuer un identifiant unique à notre nœud « À propos de nous » pour le rendre déployable, et de concevoir toutes sortes de techniques pour nous assurer qu'il ne puisse être ni supprimé ni modifié.

J'ai une approche que je considère plus logique pour ces situations :

D'abord, dans le `hook_update_N()` de mon [module de déploiement de site](http://blog.dcycle.com/blog/44/what-site-deployment-module), créer le nœud et l'élément de menu, en contournant complètement features. Quelque chose comme :

    function mysite_deploy_update_7023() {
      $node = new stdClass();
      $node->title = 'About us';
      $node->body[LANGUAGE_NONE][0]['format'] = 'filtered_html';
      $node->body[LANGUAGE_NONE][0]['value'] = 'Lorem ipsum...';
      $node->type = 'page';
      node_object_prepare($node);
      $node->uid = 1;
      $node->status = 1;
      $node->promote = 0;
      node_save($node);

      $menu_item = array(
        'link_path' => 'node/' . $node->nid,
        'link_title' => 'About us',
        'menu_name' => 'my-existing-menu-exported-via-features',
      );

      menu_link_save($item);
    }

Si vous le voulez, vous pouvez aussi mettre en œuvre [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) dans votre module sur mesure, pour vérifier que la page À propos de nous n'a pas été supprimée accidentellement, et que l'élément de menu existe et pointe vers un chemin valide.

Quels sont les avantages du contenu provisoire?

 * Il est déployable de façon standard : n'importe quel environnement peut simplement exécuter `drush updb -y`, et le contenu provisoire sera déployé.
 * Il peut être changé sans que vos features (D7) ou votre configuration (D8) ne soient considérées comme modifiées (overridden). C'est une bonne chose : si notre script de déploiement incrémentiel appelle [`features_revert()`](http://drupalcontrib.org/api/drupal/contributions!features!features.module/function/features_revert/7) ou `drush fra -y` (D7) ou `drush cim -y` (D8), tous les changements aux features sont supprimés. Nous ne voulons pas que les changements faits à notre contenu provisoire soient supprimés.
 * Il peut être testé facilement. Il suffit de nous assurer que le [`hook_install()` de notre module de déploiement de site appelle tous les `hook_update_N()`](http://blog.dcycle.com/blog/65/basic-install-file-deployment-module); nous pouvons ensuite activer notre module de déploiement de site [dans notre simpletest](http://blog.dcycle.com/blog/30/basic-test), et exécuter tous les tests que nous voulons à partir d'un point de départ connu et fiable.

Features modifiées (overridden)
------------------

Bien qu'il soit facile de modifier des features en production, je ne le recommande pas. Il est important de définir avec votre client et votre équipe ce qui est du code et ce qui est des données. Encore une fois, cela dépend du projet.

Lorsqu'une feature est modifiée, c'est le symptôme que quelqu'un ne comprend pas le processus. Voici quelques façons d'atténuer ce problème :

 * Assurez-vous que vos features sont rétablies (D7) ou que votre configuration est importée (D8) pendant votre processus de déploiement, et [automatisez ce processus](http://blog.dcycle.com/blog/46/continuous-deployment-drupal-style) avec un serveur d'intégration continue. Ainsi, si quelqu'un modifie une feature en production, elle ne le restera pas longtemps.
 * Limitez les permissions des administrateurs de sorte que seul l'utilisateur 1 puisse modifier des features (le jeu n'en vaut toutefois peut-être pas la chandelle).
 * Mettez en œuvre [`hook_requirements()`](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_requirements/7) pour vérifier s'il y a des features modifiées, et vous avertir dans le tableau de bord de l'environnement si c'est le cas.

Quelques cas limites
---------------

Maintenant, avec notre approche plus rigoureuse, comment s'en tirent nos cas limites?

**Menu de médias sociaux et ses éléments** : notre livrable ici est l'existence d'un menu de médias sociaux avec deux éléments (twitter et facebook), mais dont les liens peuvent être changés à tout moment en production sans qu'une feature soit considérée comme modifiée. Pour cela, j'utiliserais du contenu provisoire. Nous devons quand même appliquer un style distinct à chaque bouton, et notre css ne connaît pas les identifiants incrémentiels des éléments de menu que nous créons. J'ai utilisé avec succès le module [menu attributes](https://www.drupal.org/project/menu_attributes) pour associer des classes à des éléments de menu, ce qui facilite le travail du thème. Voici un exemple, en supposant que `menu_attributes` existe et que `menu-social` a été exporté comme feature.

    /**
     * Add facebook and twitter menu items
     */
    function mysite_deploy_update_7117() {
      $item = array(
        'link_path' => 'http://twitter.com',
        'link_title' => 'Twitter',
        'menu_name' => 'menu-social',
        'options' => array(
          'attributes' => array(
            'class' => 'twitter',
          )
        )
      );
      menu_link_save($item);
      $item = array(
        'link_path' => 'http://facebook.com',
        'link_title' => 'Facebook',
        'menu_name' => 'menu-social',
        'options' => array(
          'attributes' => array(
            'class' => 'facebook',
          )
        )
      );
      menu_link_save($item);
    }

Le code ci-dessus crée les éléments de menu liés aux pages d'accueil de Facebook et de Twitter, de sorte que les éditeurs de contenu puissent mettre les bons liens directement en production lorsqu'ils les auront.

Le contenu provisoire est comme des données ordinaires, mais il est créé pendant le processus de déploiement, comme service au webmestre.

**Un bloc dont l'emplacement est connu, mais pas le contenu**. Il peut être tentant d'utiliser le module [box](http://drupal.org/project/box), qui permet d'exporter des blocs avec features. Mais dans ce cas, le bloc ressemble davantage à du contenu provisoire et devrait donc être déployé à l'extérieur de features. Et si vous créez votre bloc par programmation, son identifiant est incrémentiel et il ne peut pas être déployé avec [context](https://www.drupal.org/project/context); il devrait être placé directement dans une région, encore une fois par programmation, dans un hook_update_N().

Une autre approche est de créer un type de contenu et une vue avec un affichage de type bloc, qui récupère le dernier nœud publié de ce type de contenu et l'affiche au bon endroit. Si vous choisissez cette voie (qui me semble un peu trop complexe), vous pouvez ensuite placer votre bloc avec le module context et l'exporter avec features.

**Une vue qui fait référence à l'identifiant d'un terme de taxonomie dans son filtre** : si une vue a besoin de l'identifiant d'un terme de taxonomie, la taxonomie n'est peut-être pas le bon outil. Les termes de taxonomie sont des données; ils peuvent être supprimés, leurs noms peuvent être changés. Ce n'est pas une bonne idée qu'une vue fasse référence à un terme de taxonomie précis. (Votre vue peut utiliser sans problème des termes de taxonomie pour des filtres contextuels, mais nous ne voulons pas coder en dur un terme précis dans un filtre non contextuel -- voir [ce billet](https://github.com/alberto56/dcyclesite/issues/3) pour un exemple de la façon dont je l'ai appris à mes dépens; je corrigerai cela bientôt...).

Pour ce problème, je suggère de repenser notre utilisation d'un terme de taxonomie. Je définirais plutôt un champ de sélection avec un nombre défini d'options (ayant des clés et des valeurs définies). Celles-ci sont déployables et garanties de ne pas changer sans que la feature soit considérée comme modifiée. Nos vues peuvent donc les utiliser en toute sécurité. Si vous faites ce changement sur un site existant, vous devrez faire passer tous les nœuds de l'ancienne à la nouvelle technique dans un hook_update_N() -- et probablement ajouter un test automatisé pour vous assurer que vous mettez les données à jour correctement. C'est une raison de plus de bien réfléchir aux choses au début de votre projet, et non en cours de route.

En conclusion
-------------

Le contenu et la configuration sont difficiles à définir; je préfère les définitions suivantes :

 * **Code** : logiciel déployable, livrable, versionné et testé.
 * **Données** : tout ce qui peut différer d'un environnement à l'autre.
 * **Contenu provisoire** : toutes les données qui devraient être créées pendant le processus de déploiement.

D'après mon expérience, ce qui entre dans chaque catégorie _dépend de chaque projet_. Définir ces éléments avec votre équipe pendant la planification de vos sprints vous permettra de créer un système avec moins de cas limites.
