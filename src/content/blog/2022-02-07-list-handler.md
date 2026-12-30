---
title:  "Altering a list view in drupal, using an example with Webform"
translated_title: "Modifier une vue de liste dans Drupal, avec un exemple utilisant Webform"
id: 2022-02-07
image: patent-us5a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
  - planet
permalink: /blog/2022-02-07/alter-list-view/
redirect_from:
  - /blog/2022-02-07/
  - /node/2022-02-07/
---

<!-- lang: en -->

In some cases administrative lists are actually views using the core Views module, as is the case with /admin/content (which can be modified using the Views interface at /admin/structure/views/view/content). These are quite easy to modify in a development environment, export as config, then import in a production environment. How to do so is outside the scope of this article, though.

However, certain administrative views do not use the Views module; rather they use an entity's list view, which requires some coding to modify.

For example the [Webform](https://www.drupal.org/project/webform) module does not use Views to build its administrative list of webforms. So how can we alter it?

Follow along, this article will show you how!

### Basic setup

In our example we will use [Webform](https://www.drupal.org/project/webform) 6.1.2 on Drupal 9.3.4. The general idea should apply regardless of the version though.

We will start with a standard installation along with webform_ui and webform.

### Our goal

Our goal will be to add a column to /admin/structure/webform showing the date of last submission, if any.

### How the Webform administrative list works

[webform.routing.yml](https://git.drupalcode.org/project/webform/-/blob/6.1.2/webform.routing.yml#L96-102) defines the /admin/structure/webform path as follows:

    entity.webform.collection:
      path: '/admin/structure/webform'
      defaults:
        _entity_list: 'webform'
        _title: 'Webforms'
      requirements:
        _custom_access: '\Drupal\webform\Access\WebformAccountAccess::checkOverviewAccess'

This means we are using the Webform entity's list view to display a list of webforms. In turn, the Webform entity [defines its list_builder as \Drupal\webform\WebformEntityListBuilder](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/Entity/Webform.php#L53).

The code list builder itself is at [./src/WebformEntityListBuilder.php](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/WebformEntityListBuilder.php).

The [buildHeader() and buildRow()](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/WebformEntityListBuilder.php#L219-362) methods are what need to overridden if we want to add a column.

### Creating our subclass of \Drupal\webform\WebformEntityListBuilder

THe first thing we need to do is create a subclass of WebformEntityListBuilder. We can create our own custom module, and in it, at ./my_custom_module/src/MyCustomWebformEntityListBuilder.php, create our class, overriding WebformEntityListBuilder's buildHeader() and buildRow(). We are injecting the 'date.formatter' service so we can format dates nicely the Drupal way.

    <?php
    # ./my_custom_module/src/MyCustomWebformEntityListBuilder.php

    namespace Drupal\my_custom_module;

    use Drupal\webform\WebformEntityListBuilder;
    use Drupal\webform\Entity\WebformSubmission;
    use Drupal\Core\Entity\EntityInterface;
    use Symfony\Component\DependencyInjection\ContainerInterface;
    use Drupal\Core\Entity\EntityTypeInterface;

    /**
     * Custom webform list with last submission.
     *
     * See https://blog.dcycle.com/blog/2022-02-07/alter-list-view/.
     */
    class MyCustomWebformEntityListBuilder extends WebformEntityListBuilder {

      /**
       * Injected date formatter.
       *
       * @var \Drupal\Core\Datetime\DateFormatterInterface
       */
      protected $dateFormatter;

      /**
       * {@inheritdoc}
       */
      public static function createInstance(ContainerInterface $container, EntityTypeInterface $entity_type) {
        $instance = parent::createInstance($container, $entity_type);

        $instance->dateFormatter = $container->get('date.formatter');

        return $instance;
      }

      /**
       * {@inheritdoc}
       */
      public function buildHeader() {
        return parent::buildHeader() + [
          'last_submission' => [
            'data' => $this->t('Latest submission'),
            'specifier' => 'latest',
          ],
        ];
      }

      /**
       * {@inheritdoc}
       */
      public function buildRow(EntityInterface $entity) {
        return parent::buildRow($entity) + [
          'last_submission' => $this->lastSubmission($entity),
        ];
      }

      /**
       * Get the last submission for a webform.
       *
       * @param \Drupal\Core\Entity\EntityInterface $entity
       *   A webform.
       *
       * @return string
       *   Either a formatted date, or the translated string "No submission".
       */
      public function lastSubmission(EntityInterface $entity) : string {
        if ($entity->isResultsDisabled()) {
          return $this->t('Results disabled (external)');
        }
        else {
          $query = $this->submissionStorage
            ->getQuery()
            ->accessCheck(TRUE)
            ->condition('webform_id', $entity->id())
            ->sort('completed', 'DESC')
            ->range(0, 1);

          $results = $query->execute();

          if ($row = array_pop($results)) {
            $submission = WebformSubmission::load(intval($row));
            return $this->dateFormatter->format($submission->completed->value);
          }
        }
        return $this->t('No submission');
      }

    }

### Altering the list builder for webforms

According to [this DrupalAnswers thread](https://drupal.stackexchange.com/a/192813/13414) we can alter the list builder for webform by adding this hook to our .module file:

    <?php
    # ./my_custom_module/my_custom_module.module

    /**
     * Implements hook_entity_type_alter().
     *
     * See https://drupal.stackexchange.com/a/192813/13414.
     */
    function my_custom_module_entity_type_alter(array &$entity_types) {
      /** @var $entity_types \Drupal\Core\Entity\EntityTypeInterface[] */
      $entity_types['webform']->setListBuilderClass('Drupal\my_custom_module\MyCustomWebformEntityListBuilder');
    }

You will now see the latest submission in a brand new column in the list of webforms.

### Next steps: sorting

I still cannot figure out how to sort the webforms by their last submission date. If anyone manages to do that, leave a comment in the comments thread.

Happy coding!

<!-- lang: fr -->

Dans certains cas, les listes administratives sont en fait des vues qui utilisent le module Views du cœur, comme c'est le cas de /admin/content (qui peut être modifiée avec l'interface de Views à /admin/structure/views/view/content). Elles sont assez faciles à modifier dans un environnement de développement, à exporter comme configuration, puis à importer dans un environnement de production. La façon de faire dépasse toutefois le cadre de cet article.

Cependant, certaines vues administratives n'utilisent pas le module Views; elles utilisent plutôt la vue de liste d'une entité, qui demande un peu de programmation pour être modifiée.

Par exemple, le module [Webform](https://www.drupal.org/project/webform) n'utilise pas Views pour construire sa liste administrative de formulaires web. Comment pouvons-nous donc la modifier?

Suivez-moi, cet article vous montrera comment!

### Configuration de base

Dans notre exemple, nous utiliserons [Webform](https://www.drupal.org/project/webform) 6.1.2 sur Drupal 9.3.4. L'idée générale devrait toutefois s'appliquer quelle que soit la version.

Nous commencerons avec une installation standard, avec webform_ui et webform.

### Notre objectif

Notre objectif sera d'ajouter à /admin/structure/webform une colonne indiquant la date de la dernière soumission, s'il y en a une.

### Comment fonctionne la liste administrative de Webform

[webform.routing.yml](https://git.drupalcode.org/project/webform/-/blob/6.1.2/webform.routing.yml#L96-102) définit le chemin /admin/structure/webform comme suit :

    entity.webform.collection:
      path: '/admin/structure/webform'
      defaults:
        _entity_list: 'webform'
        _title: 'Webforms'
      requirements:
        _custom_access: '\Drupal\webform\Access\WebformAccountAccess::checkOverviewAccess'

Cela signifie que nous utilisons la vue de liste de l'entité Webform pour afficher une liste de formulaires web. À son tour, l'entité Webform [définit son list_builder comme \Drupal\webform\WebformEntityListBuilder](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/Entity/Webform.php#L53).

Le code du constructeur de liste lui-même se trouve à [./src/WebformEntityListBuilder.php](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/WebformEntityListBuilder.php).

Ce sont les méthodes [buildHeader() et buildRow()](https://git.drupalcode.org/project/webform/-/blob/6.1.2/src/WebformEntityListBuilder.php#L219-362) qu'il faut redéfinir si nous voulons ajouter une colonne.

### Créer notre sous-classe de \Drupal\webform\WebformEntityListBuilder

La première chose à faire est de créer une sous-classe de WebformEntityListBuilder. Nous pouvons créer notre propre module sur mesure et y créer notre classe, à ./my_custom_module/src/MyCustomWebformEntityListBuilder.php, en redéfinissant buildHeader() et buildRow() de WebformEntityListBuilder. Nous injectons le service 'date.formatter' pour bien formater les dates à la manière de Drupal.

    <?php
    # ./my_custom_module/src/MyCustomWebformEntityListBuilder.php

    namespace Drupal\my_custom_module;

    use Drupal\webform\WebformEntityListBuilder;
    use Drupal\webform\Entity\WebformSubmission;
    use Drupal\Core\Entity\EntityInterface;
    use Symfony\Component\DependencyInjection\ContainerInterface;
    use Drupal\Core\Entity\EntityTypeInterface;

    /**
     * Custom webform list with last submission.
     *
     * See https://blog.dcycle.com/blog/2022-02-07/alter-list-view/.
     */
    class MyCustomWebformEntityListBuilder extends WebformEntityListBuilder {

      /**
       * Injected date formatter.
       *
       * @var \Drupal\Core\Datetime\DateFormatterInterface
       */
      protected $dateFormatter;

      /**
       * {@inheritdoc}
       */
      public static function createInstance(ContainerInterface $container, EntityTypeInterface $entity_type) {
        $instance = parent::createInstance($container, $entity_type);

        $instance->dateFormatter = $container->get('date.formatter');

        return $instance;
      }

      /**
       * {@inheritdoc}
       */
      public function buildHeader() {
        return parent::buildHeader() + [
          'last_submission' => [
            'data' => $this->t('Latest submission'),
            'specifier' => 'latest',
          ],
        ];
      }

      /**
       * {@inheritdoc}
       */
      public function buildRow(EntityInterface $entity) {
        return parent::buildRow($entity) + [
          'last_submission' => $this->lastSubmission($entity),
        ];
      }

      /**
       * Get the last submission for a webform.
       *
       * @param \Drupal\Core\Entity\EntityInterface $entity
       *   A webform.
       *
       * @return string
       *   Either a formatted date, or the translated string "No submission".
       */
      public function lastSubmission(EntityInterface $entity) : string {
        if ($entity->isResultsDisabled()) {
          return $this->t('Results disabled (external)');
        }
        else {
          $query = $this->submissionStorage
            ->getQuery()
            ->accessCheck(TRUE)
            ->condition('webform_id', $entity->id())
            ->sort('completed', 'DESC')
            ->range(0, 1);

          $results = $query->execute();

          if ($row = array_pop($results)) {
            $submission = WebformSubmission::load(intval($row));
            return $this->dateFormatter->format($submission->completed->value);
          }
        }
        return $this->t('No submission');
      }

    }

### Modifier le constructeur de liste des formulaires web

Selon [ce fil de DrupalAnswers](https://drupal.stackexchange.com/a/192813/13414), nous pouvons modifier le constructeur de liste de webform en ajoutant ce hook à notre fichier .module :

    <?php
    # ./my_custom_module/my_custom_module.module

    /**
     * Implements hook_entity_type_alter().
     *
     * See https://drupal.stackexchange.com/a/192813/13414.
     */
    function my_custom_module_entity_type_alter(array &$entity_types) {
      /** @var $entity_types \Drupal\Core\Entity\EntityTypeInterface[] */
      $entity_types['webform']->setListBuilderClass('Drupal\my_custom_module\MyCustomWebformEntityListBuilder');
    }

Vous verrez maintenant la dernière soumission dans une toute nouvelle colonne de la liste des formulaires web.

### Prochaines étapes : le tri

Je n'arrive toujours pas à trouver comment trier les formulaires web par date de dernière soumission. Si quelqu'un y parvient, laissez un commentaire dans le fil de commentaires.

Bonne programmation!
