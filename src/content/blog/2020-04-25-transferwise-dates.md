---
title: Making Transferwise CSV import correctly into Google Sheets
translated_title: "Importer correctement un fichier CSV de Transferwise dans Google Sheets"
id: a22db44a
image: patent-us2007a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - snippet
permalink: /blog/a22db44a/transferwise-dates/
redirect_from:
  - /blog/a22db44a/
  - /node/a22db44a/
---

<!-- lang: en -->

[Transferwise](https://transferwise.com/ca) is a cost-effective way to manage money in multiple currencies. There is unfortunately a small glitch in the date format it uses when exporting transactions as CSV.

It exports dates as DD-MM-YYYY, which is not understandable by Google Spreadsheets. This has caused me numerous headaches and calls from my accountant which could be traced back to, say a transaction having taken place on January 7th to appear on July 1st. 

Let's say my Transferwise date is in cell A1, here is how I transform it, in another cell:

    =DATE(RIGHT(A1,4),MID(A1,4,2),LEFT(A1,2))

(At first I tried using [a custom function in Google Sheets App Scripts](https://github.com/alberto56/dcycleblog/blame/d9ed430036a1f5b2296a2caa365191103cfe4106/_posts/2020-04-25-transferwise-dates.md#L18-L39), but I'm moving away from those as too complex.)

<!-- lang: fr -->

[Transferwise](https://transferwise.com/ca) est une façon économique de gérer de l'argent en plusieurs devises. Il y a malheureusement un petit problème dans le format de date utilisé lors de l'exportation des transactions en CSV.

Les dates sont exportées au format DD-MM-YYYY, que Google Spreadsheets ne comprend pas. Cela m'a causé de nombreux maux de tête et appels de mon comptable, qui s'expliquaient par le fait que, disons, une transaction du 7 janvier apparaissait au 1er juillet.

Disons que ma date Transferwise est dans la cellule A1; voici comment je la transforme, dans une autre cellule :

    =DATE(RIGHT(A1,4),MID(A1,4,2),LEFT(A1,2))

(Au début, j'ai essayé d'utiliser [une fonction personnalisée dans Google Sheets App Scripts](https://github.com/alberto56/dcycleblog/blame/d9ed430036a1f5b2296a2caa365191103cfe4106/_posts/2020-04-25-transferwise-dates.md#L18-L39), mais je m'en éloigne, car c'est trop complexe.)
