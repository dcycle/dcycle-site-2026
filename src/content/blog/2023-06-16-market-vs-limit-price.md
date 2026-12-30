---
title: "Is it worth the hassle to convert currencies with a limit price, or is it better to use a spot price instead?"
translated_title: "Vaut-il la peine de convertir des devises avec un prix limite, ou vaut-il mieux utiliser le prix au comptant?"
date: 2023-06-16T14:43:30.853Z
id: 2023-06-16
image: patent-us1700840a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2023-06-16/market-vs-limit-price-worth-it/
redirect_from:
  - /blog/2023-06-16/
  - /node/2023-06-16/
---

<!-- lang: en -->

I do a lot of business in the U.S. but I live in Canada. I therefore need to convert funds from USD to CAD on a regular basis.

[Wise](http://wise.com) allows you to convert funds either immediately, or by "auto convert" based on a "desired rate".

For example, if the USD-CAD rate offered by Wise is 1.3190 when I want to perform a conversion, I can either convert 1,000.00 USD to 1,319.00 CAD right away, or I can specify that I would like to convert it if and when the rate gets to, say, 1.3210, thereby making a cool $20, enough for at least eight red peppers.

The downside, obviously, is that 1.3190 might be a market peak, so the rate might never get to 1.3210, in which case my conversion will never go through.

A similar choice presents itself if we are purchasing, say, the Cheesecake Factory (CAKE) stock, combining our love for a sweet snack with the allure of 3.20% dividend (disclaimer: that is just an example, and in no way should be construed as advice to purchase securities):

One could purchase the stock at its current price of, say, 33.75 USD; or, one could set a "limit" price of, say 33.50 USD, thereby saving 25 cents a stock.

Again, it is possible that the price of 33.50 never materializes.

Assumption: we want to perform the transaction; we just want the best price
-----

Let's assume for the sake of this article that we want CAKE, or Canadian dollars, or whatever it is we are buying. We just want the best price.

Therefore, if our desired (limit) price materializes within a given number of days, we will will convert the funds, or purchase the stock (because we really want it).

We will assume that after a given number of days, if our desired (limit) price does not materialize, we will buy our stock, or convert our funds anyway.

Step one: getting historical data
-----

I started by getting historical data for three types of transactions:

* Conversion of funds from CAD to USD;
* Conversion of funds from USD to CAD;
* Price history of the CAKE stock (using [Yahoo Finance](https://finance.yahoo.com/quote/CAKE/history?p=CAKE))

Step two: crunching the numbers
-----

I put the historical data into three tabs in [this Google spreadsheet](https://docs.google.com/spreadsheets/d/1VuDw0i0XrrWA5yEWHcetmdkIHxOhaBD6nKbZuFStFgc/edit#gid=0):

* CAD-USD
* USD-CAD
* CAKE

The reason I put both CAD-USD and USD-CAD is because I want to come up with a demonstration that a specific approach works whether or the market price is on an upward or downward tendancy. During the period covered by our historical data, USD got more expensive for buyers paying in CAD; and inversly, CAD got cheaper for buyers paying in USD. If we can find a way to make limit orders work for us in both cases, then we know that we are not simply winning because we happen to be riding the market.

Each of our tabs contains variables in blue (you can clone the spreadsheet and put your own numbers there if you want):

* How much to bid (what percentage to remove from the current market price).
* The total number of stocks, or currency, you want to purchase.
* How many days to wait for your order to go through before buying the currency, or stock, at market price

The columns, in each of the tabs, are:

* A: The date of the transaction
* B: The rate of the currency, or price of the stock
* C: The minimum price in the X days following the date
* D: The percentage diff
* E: Whether we have a hit or not. A hit is defined as our limit price going through in the number of days specified
* F: The price of the currency, or security, on the day after our limit order expires
* G: How much the security, or currency, would cost us at market rate
* H: How much the security, or currency, would cost us using the limit price if it's a hit, or using the price at the end of the limit period, if it's a miss

On the upper-right corner of each tab you will find a table that looks like this:

| If always using market price	    | 257,699.12		 |
| If always using limit price	      | 258,307.05		 |
| (gain) or loss (negative is good) | 607.92	    	 |
| % gain (negative is good)	        | 0.24%	         |

This table tells us we are losing .24% if we are consistently using limit orders.

This is an example from the [CAD-USD sheet](https://docs.google.com/spreadsheets/d/1VuDw0i0XrrWA5yEWHcetmdkIHxOhaBD6nKbZuFStFgc/edit#gid=0). In this case our variables (the blue cells) are:

* we always bid 0.50% lower than the market price
* we want to purchase a total of 200,000.00 USD
* our limit order lasts 20 days, after which we purchase USD at the market price

Conclusions
-----

Our exercice seems to indicate that using limit purchases generally results in investment losses, and in cases where we are riding the market (for example buying CAD with USD), can result in very minimal gains (less than 0.01%).

It therefore seems to be the case that partaking in limit orders is not only not worth the hassle, but also a sure way to lose time and money.

If any of my assumptions or formulae are wrong, please let me know in the comments.

<!-- lang: fr -->

Je fais beaucoup d'affaires aux États-Unis, mais je vis au Canada. Je dois donc régulièrement convertir des fonds de USD en CAD.

[Wise](http://wise.com) vous permet de convertir des fonds soit immédiatement, soit par conversion automatique (« auto convert ») en fonction d'un « taux désiré ».

Par exemple, si le taux USD-CAD offert par Wise est de 1,3190 lorsque je veux faire une conversion, je peux soit convertir 1 000,00 USD en 1 319,00 CAD tout de suite, soit préciser que j'aimerais les convertir si et quand le taux atteint, disons, 1,3210, et ainsi empocher un beau 20 $, assez pour au moins huit poivrons rouges.

L'inconvénient, évidemment, est que 1,3190 pourrait être un sommet du marché; le taux pourrait donc ne jamais atteindre 1,3210, auquel cas ma conversion ne se ferait jamais.

Un choix semblable se présente si nous achetons, disons, l'action de Cheesecake Factory (CAKE), qui combine notre amour des collations sucrées à l'attrait d'un dividende de 3,20 % (avertissement : ce n'est qu'un exemple, qui ne devrait en aucun cas être interprété comme un conseil d'achat de titres) :

On pourrait acheter l'action à son prix actuel de, disons, 33,75 USD; ou on pourrait fixer un prix « limite » de, disons, 33,50 USD, et ainsi économiser 25 cents par action.

Encore une fois, il est possible que le prix de 33,50 ne se matérialise jamais.

Hypothèse : nous voulons effectuer la transaction; nous voulons simplement le meilleur prix
-----

Supposons, pour les besoins de cet article, que nous voulons CAKE, ou des dollars canadiens, ou quoi que ce soit que nous achetons. Nous voulons simplement le meilleur prix.

Donc, si le prix désiré (limite) se matérialise dans un nombre de jours donné, nous convertirons les fonds, ou achèterons l'action (parce que nous la voulons vraiment).

Nous supposerons qu'après un nombre de jours donné, si notre prix désiré (limite) ne se matérialise pas, nous achèterons notre action, ou convertirons nos fonds, de toute façon.

Étape un : obtenir des données historiques
-----

J'ai commencé par obtenir des données historiques pour trois types de transactions :

* Conversion de fonds de CAD en USD;
* Conversion de fonds de USD en CAD;
* Historique du prix de l'action CAKE (avec [Yahoo Finance](https://finance.yahoo.com/quote/CAKE/history?p=CAKE))

Étape deux : faire les calculs
-----

J'ai mis les données historiques dans trois onglets de [cette feuille de calcul Google](https://docs.google.com/spreadsheets/d/1VuDw0i0XrrWA5yEWHcetmdkIHxOhaBD6nKbZuFStFgc/edit#gid=0) :

* CAD-USD
* USD-CAD
* CAKE

La raison pour laquelle j'ai mis à la fois CAD-USD et USD-CAD est que je veux démontrer qu'une approche donnée fonctionne, que le prix du marché soit à la hausse ou à la baisse. Pendant la période couverte par nos données historiques, le USD est devenu plus cher pour les acheteurs payant en CAD; et inversement, le CAD est devenu moins cher pour les acheteurs payant en USD. Si nous trouvons une façon de faire fonctionner les ordres à cours limité à notre avantage dans les deux cas, nous saurons que nous ne gagnons pas simplement parce que nous suivons le marché.

Chacun de nos onglets contient des variables en bleu (vous pouvez cloner la feuille de calcul et y mettre vos propres chiffres si vous voulez) :

* Combien miser (quel pourcentage retrancher du prix actuel du marché).
* Le nombre total d'actions, ou la quantité de devises, que vous voulez acheter.
* Combien de jours attendre que votre ordre soit exécuté avant d'acheter la devise, ou l'action, au prix du marché

Les colonnes, dans chacun des onglets, sont :

* A : La date de la transaction
* B : Le taux de la devise, ou le prix de l'action
* C : Le prix minimum dans les X jours suivant la date
* D : L'écart en pourcentage
* E : Si nous avons une réussite ou non. Une réussite signifie que notre prix limite est atteint dans le nombre de jours précisé
* F : Le prix de la devise, ou du titre, le lendemain de l'expiration de notre ordre à cours limité
* G : Combien le titre, ou la devise, nous coûterait au taux du marché
* H : Combien le titre, ou la devise, nous coûterait au prix limite en cas de réussite, ou au prix à la fin de la période limite en cas d'échec

Dans le coin supérieur droit de chaque onglet, vous trouverez un tableau qui ressemble à ceci :

| Si on utilise toujours le prix du marché | 257,699.12 |
| Si on utilise toujours le prix limite | 258,307.05 |
| (gain) ou perte (négatif = bon) | 607.92 |
| % de gain (négatif = bon) | 0.24% |

Ce tableau nous indique que nous perdons 0,24 % si nous utilisons systématiquement des ordres à cours limité.

Ceci est un exemple tiré de la [feuille CAD-USD](https://docs.google.com/spreadsheets/d/1VuDw0i0XrrWA5yEWHcetmdkIHxOhaBD6nKbZuFStFgc/edit#gid=0). Dans ce cas, nos variables (les cellules bleues) sont :

* nous misons toujours 0,50 % de moins que le prix du marché
* nous voulons acheter un total de 200 000,00 USD
* notre ordre à cours limité dure 20 jours, après quoi nous achetons des USD au prix du marché

Conclusions
-----

Notre exercice semble indiquer que l'utilisation d'achats à cours limité entraîne généralement des pertes et, dans les cas où nous suivons le marché (par exemple l'achat de CAD avec des USD), peut entraîner des gains très minimes (moins de 0,01 %).

Il semble donc que recourir à des ordres à cours limité non seulement n'en vaut pas la peine, mais est aussi une façon sûre de perdre du temps et de l'argent.

Si l'une de mes hypothèses ou formules est erronée, veuillez me le faire savoir dans les commentaires.
