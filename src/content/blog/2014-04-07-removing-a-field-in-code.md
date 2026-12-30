---
title: Removing a field in code
translated_title: "Retirer un champ par le code"
id: 55
image: patent-us34363a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1396875575
tags:
  - snippet
permalink: /blog/55/removing-field-code/
redirect_from:
  - /blog/55/
  - /node/55/
---

<!-- lang: en -->

Here is a situation that happens once in a while:

 * A new content type is created, where you need a unique `nid` accross translations (for example, if you have an English and French version of an event, they both need to have nid 1 because other entities reference the entity itself (1) rather than a specific translation of the event).
 * Other content types (pages, for example) can be translated the traditional way (where you have different `nid`s for different languages).
 * To do this, [entity translation](https://drupal.org/project/entity_translation) can be used to make fields translatable, so you create a new `translatable-body` field just for events.

The above will result in there being two body fields for events, one translatable and one not. If you are using Features and a [site deployment module](/en/blog/44/what-site-deployment-module/) to deploy your site, you can use something like the following code in your site deployment module's [update hooks](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) to remove the superfluous body field instance in the event content type:

    /**
     * Remove extra body field from event
     */
    function mysite_deploy_update_7212() {
      // this might cause data loss, so it should be done before there
      // is content on production. Extra logic is needed if your have
      // data you need to move from one field instance to another.
      $entity_type = 'node';
      $field_name = 'body';
      $bundle_name = 'event';
      field_delete_instance(field_info_instance($entity_type, $field_name, $bundle_name));
      // before committing this update, make sure the event's body field
      // is removed on your dev environment and update your feature. The
      // following code will revert your feature on target sites, thus
      // ensuring that the field does not remain in your feature, where
      // it can be reintroduced later when other developers update the
      // feature
      features_revert(array('tremblant_feature' => array('node')));
      features_revert(array('tremblant_feature' => array('field_instance')));
    }

<!-- lang: fr -->

Voici une situation qui se produit de temps à autre :

 * Un nouveau type de contenu est créé, pour lequel il vous faut un `nid` unique pour toutes les traductions (par exemple, si vous avez une version anglaise et une version française d'un événement, les deux doivent avoir le nid 1, parce que d'autres entités font référence à l'entité elle-même (1) plutôt qu'à une traduction précise de l'événement).
 * D'autres types de contenu (les pages, par exemple) peuvent être traduits de la façon traditionnelle (où vous avez des `nid` différents selon la langue).
 * Pour ce faire, [entity translation](https://drupal.org/project/entity_translation) peut servir à rendre des champs traduisibles; vous créez donc un nouveau champ `translatable-body` juste pour les événements.

Il en résultera deux champs body pour les événements, l'un traduisible et l'autre non. Si vous utilisez Features et un [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/) pour déployer votre site, vous pouvez utiliser quelque chose comme le code suivant dans les [hooks de mise à jour](https://api.drupal.org/api/drupal/modules%21system%21system.api.php/function/hook_update_N/7) de votre module de déploiement de site pour retirer l'instance superflue du champ body dans le type de contenu événement :

    /**
     * Remove extra body field from event
     */
    function mysite_deploy_update_7212() {
      // this might cause data loss, so it should be done before there
      // is content on production. Extra logic is needed if your have
      // data you need to move from one field instance to another.
      $entity_type = 'node';
      $field_name = 'body';
      $bundle_name = 'event';
      field_delete_instance(field_info_instance($entity_type, $field_name, $bundle_name));
      // before committing this update, make sure the event's body field
      // is removed on your dev environment and update your feature. The
      // following code will revert your feature on target sites, thus
      // ensuring that the field does not remain in your feature, where
      // it can be reintroduced later when other developers update the
      // feature
      features_revert(array('tremblant_feature' => array('node')));
      features_revert(array('tremblant_feature' => array('field_instance')));
    }
