---
title: Using git bisect to determine when a failure was introduced
translated_title: "Utiliser git bisect pour déterminer quand un échec a été introduit"
id: 111
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1462669698
tags:
  - blog
permalink: /blog/111/using-git-bisect-determine-when-failure-was-introduced/
redirect_from:
  - /blog/111/
  - /node/111/
---

<!-- lang: en -->

So your project's tests are failing and you're not sure when the failure was introduced. Your git history might look like:

    f09c875 - failing commit
    9344dc8 - ?
    a84feca - ?
    1a66df1 - ?
    05e4293 - ?
    acbddb6 - ?
    5fb7fac - ?
    fba9f93 - ?
    93cdfa0 - ?
    c9e0fc2 - ?
    804e201 - ?
    60f034e - ?
    8db21ad - ?
    67974f0 - passing commit

You know that f09c875 is failing and 67974f0 is passing. Your failure was introduced in one of the intermediate commits, but which is it?

First, determine which script will determine whether a commit is good or bad. In this example, let's imagine there is a script called `./test.sh` which returns `0` on pass and `1` on fail. (this script can be inside or outside of your git repo).

Instead of running `./test.sh` on random intermediate commits until we find our answer, `git bisect` can do it for us. In this example, we'll tell `git bisect` which is the first commit we know to be failing, and which commit we know to be passing.

    git bisect reset
    git bisect start
    git bisect bad f09c875
    git bisect good 67974f0

Now we can tell `git bisect` to repeatedly run `./test.sh` on as many commits as necessary (ceil(_n_ log(2)) where _n_ is the number of unknown commits, in this example ceil(12 log(2)) = 4) in order to find out exactly when ./test.sh started failing:

    git bisect run ./test.sh

In this example, I have purposefully inserted a failure at commit acbddb6, so `git bisect run` will do two things, first it will tell me what the first failing commit it:

    acbddb6 is the first bad commit

Then it will checkout the last good commit, in this case `5fb7fac`.

Generally, my continuous integration server will tell me immediately if something is failing; however in rare cases, for example if our CI server is down or gives us false negatives or positives, or if we decide as a team that it is acceptable to merge in a failing branch to develop and fix it before merging develop to master, we can find ourselves in a situation where we lost track of exactly when a specific failure was introduced.

In such cases `git bisect` automation can be a great time-saver. I have recently had to use it for tests which take 10 minutes to run, on 20 commits. I started it before leaving for the night and had my answer the next morning.

<!-- lang: fr -->

Les tests de votre projet échouent donc, et vous ne savez pas quand l'échec a été introduit. Votre historique git pourrait ressembler à ceci :

    f09c875 - failing commit
    9344dc8 - ?
    a84feca - ?
    1a66df1 - ?
    05e4293 - ?
    acbddb6 - ?
    5fb7fac - ?
    fba9f93 - ?
    93cdfa0 - ?
    c9e0fc2 - ?
    804e201 - ?
    60f034e - ?
    8db21ad - ?
    67974f0 - passing commit

Vous savez que f09c875 échoue et que 67974f0 réussit. Votre échec a été introduit dans un des commits intermédiaires, mais lequel?

D'abord, déterminez quel script établira si un commit est bon ou mauvais. Dans cet exemple, imaginons qu'il y a un script nommé `./test.sh` qui retourne `0` en cas de réussite et `1` en cas d'échec. (ce script peut être dans votre dépôt git ou à l'extérieur).

Au lieu d'exécuter `./test.sh` sur des commits intermédiaires au hasard jusqu'à ce que nous trouvions notre réponse, `git bisect` peut le faire pour nous. Dans cet exemple, nous dirons à `git bisect` quel est le premier commit que nous savons en échec, et quel commit nous savons réussi.

    git bisect reset
    git bisect start
    git bisect bad f09c875
    git bisect good 67974f0

Nous pouvons maintenant dire à `git bisect` d'exécuter `./test.sh` sur autant de commits que nécessaire (ceil(_n_ log(2)), où _n_ est le nombre de commits inconnus, dans cet exemple ceil(12 log(2)) = 4) afin de trouver exactement quand ./test.sh a commencé à échouer :

    git bisect run ./test.sh

Dans cet exemple, j'ai volontairement inséré un échec au commit acbddb6; `git bisect run` fera donc deux choses. D'abord, il me dira quel est le premier commit en échec :

    acbddb6 is the first bad commit

Puis il passera au dernier bon commit, dans ce cas `5fb7fac`.

En général, mon serveur d'intégration continue me dira immédiatement si quelque chose échoue; toutefois, dans de rares cas, par exemple si notre serveur de CI est en panne ou nous donne de faux négatifs ou positifs, ou si nous décidons en équipe qu'il est acceptable de fusionner une branche en échec dans develop et de la corriger avant de fusionner develop dans master, nous pouvons nous retrouver dans une situation où nous ne savons plus exactement quand un échec précis a été introduit.

Dans de tels cas, l'automatisation de `git bisect` peut faire gagner beaucoup de temps. J'ai récemment eu à l'utiliser pour des tests qui prennent 10 minutes à exécuter, sur 20 commits. Je l'ai démarré avant de partir pour la soirée et j'avais ma réponse le lendemain matin.
