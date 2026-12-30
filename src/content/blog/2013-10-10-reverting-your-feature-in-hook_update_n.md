---
title: Reverting your feature in hook_update_n
translated_title: "Rétablir votre feature dans hook_update_n"
id: 29
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1381432440
permalink: /blog/reverting-your-feature-hookupdaten/
redirect_from:
  - /blog/29/
  - /node/29/
---

<!-- lang: en -->

/**
 * Revert the feature for stm_nav
 */
function mysite_deploy_update_7018() {
  features_revert(array('mysite_feature' => array('context')));
}

Go to admin/structure/features/mysite_feature/recreate
to figure ou the machine name (e.g. context)

<!-- lang: fr -->

/**
 * Revert the feature for stm_nav
 */
function mysite_deploy_update_7018() {
  features_revert(array('mysite_feature' => array('context')));
}

Allez à admin/structure/features/mysite_feature/recreate
pour trouver le nom machine (p. ex. context)
