---
title: systemd as a replacement for cron every 10 seconds
translated_title: "systemd pour remplacer cron toutes les 10 secondes"
author: admin
id: 112
created: 1468424664
tags:
  - snippet
permalink: /blog/112/systemd-replacement-cron-every-10-seconds/
redirect_from:
  - /blog/112/
  - /node/112/
---

<!-- lang: en -->

I use [CoreOS](https://coreos.com) which does not support cron, and uses `systemd` instead. I sometimes need to run scripts every set time, for example every 10 seconds; here is how I go about it:

First, [Scheduling tasks with systemd timers](https://coreos.com/os/docs/latest/scheduling-tasks-with-systemd-timers.html) on the CoreOS website contains the basics, but the task is set to run every 10 minutes:

    OnCalendar=*:0/10

I have found very little information online about the `OnCalendar` syntax, but by trial and error, I have gotten my scripts to work every 10 seconds like this:

    OnCalendar=*:*:0/10

<!-- lang: fr -->

J'utilise [CoreOS](https://coreos.com), qui ne prend pas en charge cron et utilise plutôt `systemd`. J'ai parfois besoin d'exécuter des scripts à intervalle fixe, par exemple toutes les 10 secondes; voici comment je m'y prends :

D'abord, [Scheduling tasks with systemd timers](https://coreos.com/os/docs/latest/scheduling-tasks-with-systemd-timers.html), sur le site de CoreOS, contient les bases, mais la tâche est configurée pour s'exécuter toutes les 10 minutes :

    OnCalendar=*:0/10

J'ai trouvé très peu d'information en ligne sur la syntaxe de `OnCalendar` mais, par essais et erreurs, j'ai réussi à faire fonctionner mes scripts toutes les 10 secondes comme ceci :

    OnCalendar=*:*:0/10
