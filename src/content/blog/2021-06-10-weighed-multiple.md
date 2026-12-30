---
title:  "Weighted average is bad; weighted average from multiple sources is worse"
translated_title: "La moyenne pondérée, c'est mauvais; la moyenne pondérée à partir de plusieurs sources, c'est pire"
id: 2021-06-10
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2021-06-10/weighed/
redirect_from:
  - /blog/2021-06-10/
  - /node/2021-06-10/
---

<!-- lang: en -->

I've already written about why I hate the "weighted average" accounting method for foreign funds in [Producing an expense report in foreign funds using the weighted average method (May 12, 2020)](/en/blog/2020-05-12/weighted/).

In this post I'll take a hypothetical example of having two different funding partners, each requiring the weighted average method.

Let's say for example both funding partners provide funding in CAD (Canadian dollars) to a project whose expenses are in HTG (Haitian Gourdes).

To recap what weighted average is: a weighted average funder-specific exchange rate is calculated each time money is sent over. For example:

|Date      |CAD sent  |HTG in (out)|CAD reported|Rate|Weighted avg|CAD left|
|----------|----------|------------|------------|----|------------|--------|
|2020-01-01|10000     |650,000     |            |65  |65 (1)      |10000   |
|2020-01-15|          |(325,000)   |5000        |    |65          |5000    |
|2020-02-01|5000      |375,000     |            |75  |70 (2)      |10000   |

Note 1: the first time funding is sent, the weighted average is equal to the operation rate (in this example 65).
Note 2: the second time funding is sent, the weighted average is calculated thus: (p/t * pr) + (n/t * nr), where

* p = previous amount, in this case 5000, which is the amount left over from the previous transfer.
* t = the total amount in our account after the new transfer, in this case 10000.
* pr = the previous weighted rate, in this case 65.
* n = the newly transferred amount, in this case 5000.
* nr = the new operation rate, in this case 75.

So after 2020-02-01, we have a weighted average exchange rate of 70. This does require going through some accounting hoops and I don't like it.

This gets exponentially more complicated once we have two, three, or heaven forbid, four funders, all requiring weighted average reporting, with two, three, or (in a real world example I'm working on) FOUR currencies (CAD, HTG, USD, and EUR in case you're wondering).

Let's just imagine we have a new funding source who requires that we use weighted average, and that funding source is also CAD to HTG. But this second funding source sends us money on the 15th of each month:

|Date      |CAD sent  |HTG in (out)|CAD reported|Rate|Weighted avg|CAD left|
|----------|----------|------------|------------|----|------------|--------|
|2020-01-15|10000     |700,000     |            |70  |70          |10000   |
|2020-01-31|          |(350,000)   |5000        |    |70          |5000    |
|2020-02-15|5000      |400,000     |            |80  |75          |10000   |

On 2020-02-15, our organization has the following on its books:

375,000 HTG which have an assigned exchange rate of 70 HTG for 1 CAD.
400,000 HTG which have an assigned exchange rate of 75 HTG for 1 CAD.

At this point if we buy, say, two fans, for 5,250 HTG apeice (it gets hot in Haiti), one for each project, our first fan is reported as 75 CAD (5250/70) to funder number 1, and our second fan is reported as 70 CAD (5250/75) to funder number two.

Now imagine we have four or more income sources, in several currencies, and imagine our entire project budget is less than a million dollars, you can see how accounting and reporting can get very complex, and unintuitive, very quickly: every unit of currency needs to be assigned a "rate".

In the context of countries with inadequate banking infrastructure, and countries that have dual currency situations (like Haiti with HTG and USD, and I will not even get into the "Haitian Dollar" which is another way of calculating prices), organizations need to deal mostly with petty cash accounts and cash payments for almost everything.

This means:

* we have a USD bank account
* we have HTG petty cash account
* we have USD petty cash account
* our funding comes in in EUR and CAD
* every HTG in our petty cash, every USD in our bank account, and every USD in our petty cash, are "assigned" a weighed average, which is different depending on the number of funding sources

Off-the-shelf accounting software such as Quickbooks simply cannot deal with these situations, in my experience anyway, meaning we need complex Excel spreadsheets and the knowledge to use them.

Dcycle has documented and published its solution at https://accounting.dcycle.com, which is currently being used in projects in Haiti and Togo, to address some of these issues.

An even better way to address them would be to do away with weighted averages entirely and use each day's published exchange rate for calculations, and accounting for exchange gains and losses, and bank transfer fees, as we would any other expense or gain.

<!-- lang: fr -->

J'ai déjà expliqué pourquoi je déteste la méthode comptable de la « moyenne pondérée » pour les fonds en devises étrangères dans [Produire un rapport de dépenses en devises étrangères avec la méthode de la moyenne pondérée (12 mai 2020)](/fr/blogue/2020-05-12/weighted/).

Dans cet article, je prendrai l'exemple hypothétique de deux partenaires financiers différents, qui exigent chacun la méthode de la moyenne pondérée.

Disons par exemple que les deux partenaires financiers fournissent des fonds en CAD (dollars canadiens) à un projet dont les dépenses sont en HTG (gourdes haïtiennes).

Pour rappeler ce qu'est la moyenne pondérée : un taux de change moyen pondéré, propre au bailleur de fonds, est calculé chaque fois que de l'argent est envoyé. Par exemple :

|Date      |CAD envoyés|HTG entrées (sorties)|CAD déclarés|Taux|Moy. pondérée|CAD restants|
|----------|----------|------------|------------|----|------------|--------|
|2020-01-01|10000     |650,000     |            |65  |65 (1)      |10000   |
|2020-01-15|          |(325,000)   |5000        |    |65          |5000    |
|2020-02-01|5000      |375,000     |            |75  |70 (2)      |10000   |

Note 1 : la première fois que des fonds sont envoyés, la moyenne pondérée est égale au taux de l'opération (dans cet exemple, 65).
Note 2 : la deuxième fois que des fonds sont envoyés, la moyenne pondérée est calculée ainsi : (p/t * pr) + (n/t * nr), où

* p = montant précédent, dans ce cas 5000, soit le montant restant du transfert précédent.
* t = le montant total dans notre compte après le nouveau transfert, dans ce cas 10000.
* pr = le taux pondéré précédent, dans ce cas 65.
* n = le montant nouvellement transféré, dans ce cas 5000.
* nr = le nouveau taux de l'opération, dans ce cas 75.

Donc, après le 2020-02-01, nous avons un taux de change moyen pondéré de 70. Cela demande quelques acrobaties comptables et je n'aime pas ça.

Cela devient exponentiellement plus compliqué lorsque nous avons deux, trois ou, à Dieu ne plaise, quatre bailleurs de fonds, qui exigent tous des rapports à moyenne pondérée, avec deux, trois ou (dans un exemple réel sur lequel je travaille) QUATRE devises (CAD, HTG, USD et EUR, si vous vous posez la question).

Imaginons simplement que nous avons une nouvelle source de financement qui exige que nous utilisions la moyenne pondérée, et que cette source est aussi de CAD vers HTG. Mais cette deuxième source nous envoie de l'argent le 15 de chaque mois :

|Date      |CAD envoyés|HTG entrées (sorties)|CAD déclarés|Taux|Moy. pondérée|CAD restants|
|----------|----------|------------|------------|----|------------|--------|
|2020-01-15|10000     |700,000     |            |70  |70          |10000   |
|2020-01-31|          |(350,000)   |5000        |    |70          |5000    |
|2020-02-15|5000      |400,000     |            |80  |75          |10000   |

Le 2020-02-15, notre organisation a ceci dans ses livres :

375 000 HTG auxquelles est attribué un taux de change de 70 HTG pour 1 CAD.
400 000 HTG auxquelles est attribué un taux de change de 75 HTG pour 1 CAD.

À ce stade, si nous achetons, disons, deux ventilateurs à 5 250 HTG chacun (il fait chaud en Haïti), un pour chaque projet, notre premier ventilateur est déclaré à 75 CAD (5250/70) au bailleur de fonds numéro 1, et notre deuxième ventilateur est déclaré à 70 CAD (5250/75) au bailleur de fonds numéro deux.

Imaginez maintenant que nous avons quatre sources de revenus ou plus, dans plusieurs devises, et que le budget total de notre projet est de moins d'un million de dollars : vous pouvez voir comment la comptabilité et les rapports peuvent devenir très complexes, et peu intuitifs, très rapidement : chaque unité de devise doit se voir attribuer un « taux ».

Dans le contexte de pays dont l'infrastructure bancaire est inadéquate, et de pays où circulent deux devises (comme Haïti avec les HTG et les USD, sans même parler du « dollar haïtien », une autre façon de calculer les prix), les organisations doivent surtout composer avec des petites caisses et des paiements en espèces pour presque tout.

Cela signifie que :

* nous avons un compte bancaire en USD
* nous avons une petite caisse en HTG
* nous avons une petite caisse en USD
* nos fonds arrivent en EUR et en CAD
* chaque HTG de notre petite caisse, chaque USD de notre compte bancaire et chaque USD de notre petite caisse se voient « attribuer » une moyenne pondérée, qui varie selon le nombre de sources de financement

Les logiciels de comptabilité du commerce comme Quickbooks ne peuvent tout simplement pas gérer ces situations, du moins selon mon expérience; il nous faut donc des feuilles de calcul Excel complexes et les connaissances pour les utiliser.

Dcycle a documenté et publié sa solution à https://accounting.dcycle.com, actuellement utilisée dans des projets en Haïti et au Togo, pour régler certains de ces problèmes.

Une encore meilleure façon de les régler serait d'abandonner complètement les moyennes pondérées, d'utiliser le taux de change publié chaque jour pour les calculs, et de comptabiliser les gains et pertes de change, ainsi que les frais de virement bancaire, comme n'importe quels autres dépenses ou gains.
