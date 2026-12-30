---
title: What does it take to succeed with TDD, and why should you make the effort?
translated_title: "Que faut-il pour réussir le TDD, et pourquoi faire l'effort?"
id: 97
image: patent-us1700840a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1436289626
tags:
  - blog
permalink: /blog/97/what-does-it-take-succeed-tdd-and-why-should-you-make-effort/
redirect_from:
  - /blog/97/
  - /node/97/
---

<!-- lang: en -->

A few weeks ago, I participated in an online panel on the subject of Test-Driven Development as part of Continuous Discussions (#c9d9), a series of community panels about Agile, Continuous Delivery and DevOps. Watch a recording of the panel:

<iframe width="560" height="315" src="https://www.youtube.com/embed/m8YQYidmWSc?list=PLLeSO3RXTSFPATr69H4MI9mtavDF6WMH_" frameborder="0" allowfullscreen></iframe>

Continuous Discussions is a community initiative by [Electric Cloud](http://electric-cloud.com/powering-continuous-delivery/), which powers Continuous Delivery at businesses like SpaceX, Cisco, GE and E*TRADE by automating their build, test and deployment processes.

Below are a few insights from my contribution to the panel:

What are the measurable benefits of TDD?
-----

“I find it very useful to develop in two modes. You start in creative mode, where you define what needs to be done and you think about your ‘sad path’, how your system should react when things go wrong, you think about your ‘happy path’ and your edge cases. Developers need this kind of space to think about this stuff and to write it down as a test, and even think about it together as a team and write down failing tests that demonstrate what they want their system to do.

“Once those tests are in place we switch to a mode I call ‘in the zone’, in which we focus single-mindedly on fixing those tests and making them pass – that’s a less creative mode. Separating the two avoids problems of feature creep, and often if you don’t write your failing tests and your sad paths first, you don’t think about how your system should work when things go wrong. Whereas if you consciously think about it first, it becomes a test, and forces you to write code to fit all possible eventual outcomes.

“That’s a measurable benefit which is the most visible for developers. And the most visible benefit is preventing the ‘regression wall’ which happens a few months into a project, where the majority of work on a non-TDD project becomes fixing bugs, stuff that supposedly ‘worked before’ and doesn’t work anymore. When a team hits 50% of their time or more on fixing regressions, that’s what I call the ‘regression wall’ and that’s when teams start to panic and say, we should start testing, but it’s too late, they should have started testing much earlier.”

What are the challenges of TDD?
-----

“It’s not very technically challenging, it’s more about getting people into the mindset of doing testing. First of all, if you want to get into TDD – double your development time, double your lead time, that’s what it takes. So it’s not a magic bullet. Often clients who reach that regression wall think of TDD, they get a TDD consultant and they think it’s a magic bullet to make them go faster. They will go faster but first they’ll go slower because they have to pay off that technical debt. So let’s sell the clients and the stakeholders and team on that idea, going slower to go faster later on.

“Then there is ‘test paralysis’, when a team is sold on writing tests but they’re not actually writing tests, and that’s because they’re saying, this thing I’m writing is so simple and obvious that I’m not going to write a test for it, but not writing a test for the simple stuff, means that when you get to the complex stuff, you won’t have the practice to write tests. You get into this loop and then you never write any tests, it’s difficult to break that loop, it’s very psychological.”

What are the alternatives to TDD?
-----

“The only really credible alternative is writing tests after writing your code. Many clients have expressed interest in doing this, and I’ve actually never seen it work. Once you have code that supposedly ‘works’, for example you can demo it to a client, you lose all your incentive to write the tests because it works. And people need an incentive to write tests.

“Also, code is actually very different if you write it after a test and before. If you write code after you write a test it’s a lot more discrete, modular, and logical. If you write code before testing, for example to make a demo work, the code is much harder to work out.

"Other alternatives are having some QA department, which doesn’t really work either. Having done TDD for several years I would say ‘none’, there are no alternatives.”

What’s your best TDD horror story?
-----

“I do web development so we have production sites, and we sold one client on the idea of doing TDD and CI and best practices, they would have less bells and whistles and more quality. And a week before they went into user testing, they came up with all these bugs, and it was so weird that we had them, bugs in the underlying framework, and it turned out that while some of the senior people were out on vacation, there was a small bug, a junior developer logged into the production site and 'fixed' that bug, bypassing the entire process, and introducing 10 major regressions at the same time.

“It goes to show two things – the value of TDD, the fact that this developer is used to working this way without thinking about regressions and testing: if we hadn’t been doing TDD, there wound really have been these 10 regressions in our code. Also, TDD is part of a quality ecosystem, including CI and best practices, having the production server under lock down at all times, nobody should have permission to change the production site under any circumstances. In our case we gave this permission and I spent a week trying to solve the emerging problems until I realized there was that change on production, subverting our process.”

<!-- lang: fr -->

Il y a quelques semaines, j'ai participé à un panel en ligne sur le développement piloté par les tests (TDD) dans le cadre de Continuous Discussions (#c9d9), une série de panels communautaires sur l'agilité, la livraison continue et DevOps. Regardez un enregistrement du panel :

<iframe width="560" height="315" src="https://www.youtube.com/embed/m8YQYidmWSc?list=PLLeSO3RXTSFPATr69H4MI9mtavDF6WMH_" frameborder="0" allowfullscreen></iframe>

Continuous Discussions est une initiative communautaire d'[Electric Cloud](http://electric-cloud.com/powering-continuous-delivery/), qui propulse la livraison continue dans des entreprises comme SpaceX, Cisco, GE et E*TRADE en automatisant leurs processus de construction, de test et de déploiement.

Voici quelques idées tirées de ma contribution au panel :

Quels sont les avantages mesurables du TDD?
-----

« Je trouve très utile de développer en deux modes. On commence en mode créatif, où on définit ce qui doit être fait et où on pense à son "chemin triste", à la façon dont le système devrait réagir lorsque les choses tournent mal; on pense à son "chemin heureux" et à ses cas limites. Les développeurs ont besoin de ce genre d'espace pour penser à ces choses et les écrire sous forme de test, et même pour y penser ensemble, en équipe, et écrire des tests qui échouent et qui démontrent ce qu'ils veulent que leur système fasse.

« Une fois ces tests en place, nous passons à un mode que j'appelle "dans la zone", où nous nous concentrons exclusivement sur la correction de ces tests pour les faire réussir – c'est un mode moins créatif. Séparer les deux évite les problèmes de dérive des fonctionnalités et, souvent, si on n'écrit pas d'abord ses tests qui échouent et ses chemins tristes, on ne pense pas à la façon dont le système devrait fonctionner lorsque les choses tournent mal. Alors que si on y pense consciemment d'abord, cela devient un test, et cela oblige à écrire du code qui tient compte de tous les résultats possibles.

« C'est un avantage mesurable, le plus visible pour les développeurs. Et l'avantage le plus visible est de prévenir le "mur de régression" qui survient quelques mois après le début d'un projet, lorsque la majorité du travail, dans un projet sans TDD, devient la correction de bogues, de choses qui supposément "fonctionnaient avant" et ne fonctionnent plus. Lorsqu'une équipe consacre 50 % de son temps ou plus à corriger des régressions, c'est ce que j'appelle le "mur de régression", et c'est là que les équipes commencent à paniquer et à dire qu'il faudrait commencer à tester; mais il est trop tard, elles auraient dû commencer à tester beaucoup plus tôt. »

Quels sont les défis du TDD?
-----

« Ce n'est pas un grand défi technique, il s'agit plutôt d'amener les gens à adopter l'état d'esprit des tests. D'abord, si vous voulez vous lancer dans le TDD, doublez votre temps de développement, doublez vos délais, c'est ce qu'il faut. Ce n'est donc pas une solution miracle. Souvent, les clients qui atteignent ce mur de régression pensent au TDD, engagent un consultant en TDD et croient que c'est une solution miracle pour aller plus vite. Ils iront plus vite, mais ils iront d'abord plus lentement, parce qu'ils doivent rembourser cette dette technique. Convainquons donc les clients, les parties prenantes et l'équipe de cette idée : aller plus lentement pour aller plus vite par la suite.

« Ensuite, il y a la "paralysie des tests", lorsqu'une équipe est convaincue de l'idée d'écrire des tests mais n'en écrit pas réellement, parce qu'elle se dit : cette chose que j'écris est si simple et évidente que je n'écrirai pas de test. Mais ne pas écrire de test pour les choses simples signifie que, lorsqu'on arrive aux choses complexes, on n'a pas l'habitude d'écrire des tests. On entre dans cette boucle et on n'écrit jamais de tests; il est difficile de briser cette boucle, c'est très psychologique. »

Quelles sont les solutions de rechange au TDD?
-----

« La seule solution de rechange vraiment crédible est d'écrire des tests après avoir écrit le code. De nombreux clients se sont dits intéressés à le faire, et je n'ai en fait jamais vu cela fonctionner. Une fois qu'on a du code qui supposément "fonctionne", par exemple qu'on peut en faire la démonstration à un client, on perd toute motivation à écrire les tests, parce que ça fonctionne. Et les gens ont besoin d'une motivation pour écrire des tests.

« De plus, le code est en fait très différent selon qu'on l'écrit après un test ou avant. Si on écrit le code après avoir écrit un test, il est beaucoup plus discret, modulaire et logique. Si on écrit du code avant de tester, par exemple pour faire fonctionner une démonstration, le code est beaucoup plus difficile à comprendre.

« Une autre solution est d'avoir un service d'assurance qualité, ce qui ne fonctionne pas vraiment non plus. Après plusieurs années de TDD, je dirais "aucune", il n'y a pas de solution de rechange. »

Quelle est votre meilleure histoire d'horreur liée au TDD?
-----

« Je fais du développement web, nous avons donc des sites de production, et nous avons convaincu un client de l'idée de faire du TDD, de la CI et de suivre les meilleures pratiques : il aurait moins de fioritures et plus de qualité. Et une semaine avant le début des tests utilisateurs, tous ces bogues sont apparus, et c'était très étrange que nous les ayons, des bogues dans le cadre sous-jacent; il s'est avéré que, pendant que certaines des personnes les plus expérimentées étaient en vacances, il y avait eu un petit bogue, et un développeur junior s'était connecté au site de production et avait "corrigé" ce bogue, en contournant tout le processus et en introduisant 10 régressions majeures du même coup.

« Cela montre deux choses : la valeur du TDD, et le fait que ce développeur avait l'habitude de travailler ainsi, sans penser aux régressions ni aux tests; si nous n'avions pas fait de TDD, il y aurait réellement eu ces 10 régressions dans notre code. De plus, le TDD fait partie d'un écosystème de qualité, qui comprend la CI et les meilleures pratiques, avec un serveur de production verrouillé en tout temps; personne ne devrait avoir la permission de modifier le site de production, sous aucun prétexte. Dans notre cas, nous avions donné cette permission, et j'ai passé une semaine à essayer de résoudre les problèmes qui apparaissaient, jusqu'à ce que je réalise qu'il y avait eu ce changement en production, qui court-circuitait notre processus. »
