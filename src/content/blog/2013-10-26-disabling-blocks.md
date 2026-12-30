---
title: Disabling Blocks
translated_title: "Désactiver des blocs"
id: 32
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1382788207
tags:
  - snippet
permalink: /blog/32/disabling-blocks/
redirect_from:
  - /blog/32/
  - /node/32/
---

<!-- lang: en -->

Dcycle considers two types of block positionings on a site:

 * End-user defined blocks, positioned with the blocks module.
 * Deployable block positionings, deployed through features and context.

To remove default blocks like the "Powered by Drupal", "Search" and "Navigation", put this code in your deployment module's update or install hook. If you need them to appear later, you can put them where you want with Context and Features.

    $mytheme = 'mytheme';
    foreach (array('user' => 'login', 'search' => 'form', 'system' => 'navigation') as $module => $delta) {
      $num_updated = db_update('block') // Table name no longer needs {}
        ->fields(array(
          'region' => '-1',
        ))
        ->condition('module', $module, '=')
        ->condition('delta', $delta, '=')
        ->condition('theme', $mytheme, '=')
        ->execute();
    }

<!-- lang: fr -->

Dcycle considère deux types de positionnement de blocs sur un site :

 * Les blocs définis par l'utilisateur final, positionnés avec le module blocks.
 * Les positionnements de blocs déployables, déployés au moyen de features et de context.

Pour retirer les blocs par défaut comme « Powered by Drupal », « Search » et « Navigation », mettez ce code dans le hook de mise à jour ou d'installation de votre module de déploiement. Si vous avez besoin qu'ils apparaissent plus tard, vous pouvez les mettre où vous voulez avec Context et Features.

    $mytheme = 'mytheme';
    foreach (array('user' => 'login', 'search' => 'form', 'system' => 'navigation') as $module => $delta) {
      $num_updated = db_update('block') // Table name no longer needs {}
        ->fields(array(
          'region' => '-1',
        ))
        ->condition('module', $module, '=')
        ->condition('delta', $delta, '=')
        ->condition('theme', $mytheme, '=')
        ->execute();
    }
