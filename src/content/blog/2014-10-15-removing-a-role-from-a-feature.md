---
title: Removing a role from a feature
translated_title: "Retirer un rôle d'une feature"
id: 76
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1413378509
tags:
  - snippet
permalink: /blog/76/removing-role-feature/
redirect_from:
  - /blog/76/
  - /node/76/
---

<!-- lang: en -->

Say you have created a user role and deployed it with a feature dependent on your [site deployment module](/en/blog/44/what-site-deployment-module/). Now you want to delete it:

First, remove it from your feature.

Next, add an update hook to your site deployment module reverting your feature.

You will still need to remove it by adding this code to an update hook in your site deployment module.

    $r = user_role_load_by_name('role name');
    if ($r) {
      user_role_delete('role name');
    }

<!-- lang: fr -->

Disons que vous avez créé un rôle d'utilisateur et l'avez déployé avec une feature dont dépend votre [module de déploiement de site](/fr/blogue/44/what-site-deployment-module/). Vous voulez maintenant le supprimer :

D'abord, retirez-le de votre feature.

Ensuite, ajoutez à votre module de déploiement de site un hook de mise à jour qui rétablit votre feature.

Vous devrez encore le supprimer en ajoutant ce code à un hook de mise à jour de votre module de déploiement de site.

    $r = user_role_load_by_name('role name');
    if ($r) {
      user_role_delete('role name');
    }
