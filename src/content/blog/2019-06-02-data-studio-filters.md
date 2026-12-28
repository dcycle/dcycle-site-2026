---
title:  "Filters on Blended Data in Google Data Studio"
translated_title: "Filtres sur des données combinées dans Google Data Studio"
date:   2019-06-01
id: 2019-06-01
tags:
  - blog
permalink: /blog/2019-06-01/data-studio-filters/
redirect_from:
  - /blog/2019-06-01/
---

<!-- lang: en -->

[Google Data Studio](https://datastudio.google.com/) is a free service which allows you to create dashboards based on multiple data sources, especially Google-centric ones but also databases. The data can be filtered by date and other so-called dimensions.

Previous knowledge
-----

This article assumes you have some previous knowledge of how to create databases, of how to connect them to Google Data Studio dashboards; and how to display data and filters on Google Data Studio.

Premise
-----

Consider this database table:

    Table "Pies_Sold"

    | State | Amount |
    |-------|--------|
    | MA    | 200    |
    | LA    | 140    |
    | AZ    | 45     |
    | Other | 300    |

If we provided the above data source to a Google Data Studio, we could display a "scorecard" indicating that a total of 685 pies have been sold (200 + 140 + 45 + 300), but we could also provide a "State" filter which would display "MA", "LA", "AZ" and "Other".

Selecting "LA", for example, would display 140.

Now consider this second table:

    Table "Subcontractors"

    | Province_or_state | Count |
    |-------------------|-------|
    | Massachusetts     | 2     |
    | Connecticut       | 1     |
    | OTHER             | 2     |

We could now display a second "scorecard" displaying a total of 5 subcontractors, and filter it by "Massachusetts", "Connecticut" or "OTHER".

To follow along
-----

To follow along, you can create a virtual machine with MySQL and add the above data:

    create database datablending;
    use datablending;
    CREATE TABLE Pies_Sold (State VARCHAR(6), Amount INT);
    CREATE TABLE Subcontractors(Province_or_state VARCHAR(16), Count INT);
    INSERT INTO Pies_Sold VALUES ('MA', 200);
    INSERT INTO Pies_Sold VALUES ('LA', 140);
    INSERT INTO Pies_Sold VALUES ('AZ', 45);
    INSERT INTO Pies_Sold VALUES ('Other', 300);
    INSERT INTO Subcontractors VALUES ('Massachusetts', 2);
    INSERT INTO Subcontractors VALUES ('Connecticut', 1);
    INSERT INTO Subcontractors VALUES ('OTHER', 2);

Make sure this database is accessible to the world (on a temporary virtual machine for example), go to [Google Data Studio](https://datastudio.google.com/), and create a new blank report called "datablending".

In that report, add your two tables as two datasources, and add them to your report (The "Add to report" button might take a minute to appear).

Build your report
-----

At this point, we can use the "Add a chart" function to add two "Scorecards":

* "Amount" from "Pies_Sold"
* "Count" from "Subcontractors"

We now want to filter these by state, so we can click on the inverted pyramid "Add a filter" button, and create two filters:

* "State" which filters "Pies_Sold"
* "Province_or_state" which filters "Subcontractors"

The problem
-----

When you "View" your report now, you can filter Pies Sold by State, and you can filter Subcontractors by Province or State, _but not both at the same time_.

We would like a filter that combines the two, a "blended" filter which would allow us to select "Massachusetts (MA)" and display 200 pies sold, and 2 subcontractors, for example.

Of course, we must imagine that we did not create this data ourselves, indeed that we don't even have write access to this data; perhaps we are an employee of a company which just acquired another company and have been asked to provide a dashboard for our jet-setting CEO. Perhaps we want to combine data from several data sources, spanning several systems such as Google Analytics and Databases.

Adding fields to our data sources
-----

The first issue is that our "State" fields (corresponding to MySQL columns) are incompatible:

* they have different names (State, and Province_or_state);
* the same values are labelled differently ("MA" vs "Massachusetts");
* both fields have values which do not exist in the corresponding field of the other table (Pies Sold has LA (Louisiana), and Subcontractors has Connecticut).

First step, select your base data source
-----

In an ideal world, we'd like to design a blended filter which would provide the following data (spoiler: it's not possible):

| State | Pies sold | Subcontractors |
|-------|-----------|----------------|
| MA    | 200       | 2              |
| CT    | 0         | 1              |
| LA    | 140       | 0              |
| AZ    | 45        | 0              |
| Other | 300       | 2              |

This takes data from two data sources, "Pies sold", the first or "left" one, and "Subcontractors", the second or "right" one.

What we'd like to do is to fetch states from both data sources and blend them, whether the columns exist in both sources (such as Massachusetts/MA, Other); in the "left" one (AZ); or in the right one only (Connecticut/CT).

What we just described is known as an _outer join_ because we are using data from the intersection of the left and right sources, then _moving outward_ to those columns which exist only in the left source, or only in the right source.

The Google Data Studio Left Join Only Limitation
-----

Contrary to an _outer join_ which uses columns from both the left and right data sources, a _left join_ uses only those columns which are in the left data source, and if they also happen to be exist in the right data source, will use them also, _but will completely ignore all data which is in the right data source only_ (such as Connecticut/CT in this example, if our right source is the "Subcontractors" table).

At the time of this writing, [Google Data Studio only seems to support left joins](https://support.google.com/datastudio/answer/9061420?hl=en).

(A post on AdvertiseCommunity, "Is there no way to do any other table join than a Left Join?", which has since been removed, had an accepted answer from July, 2018 suggesting Google's "BigQuery" be used as a middleware between your data sources and Google Data Studio; you could also build your own middleware to get around the Google Data Studio Left Join Only Limitation; however these solutions are outside of the scope of the current article.)

First step, choose your base data source and how to represent your data
-----

Because the following columns are shared by both your "Pies sold" and "Subcontractors" tables, we can make them appear in your blended data regardless of what you do:

* Massachusetts (MA)
* Other

Because life is about choices, now you will need to choose whether your blended data will include Louisiana (LA) and Arizona (AZ) (Pies) **or** Connecticut (CT) (Subcontractors). If you choose Pies as your base data source, Connecticut (CT) will need to bundled with "Other"; if you choose Subcontractors, Louisiana (LA) and Arizona (AZ) will need to be bundled with "Other".

In our example, we will sacrifice Connecticut and bundle its data with "Other".

Step 2, create calculated fields which have the same name and values as your base fields
-----

Let's edit our first data source, "Pies sold", and **add a calculated field** called "Standard State". Let's say we want our states to be displayed in the format "State name (abbreviation)", our formula might be:

    CASE
      WHEN State IN ("MA") THEN "Massachusetts (MA)"
      WHEN State IN ("LA") THEN "Louisiana (LA)"
      WHEN State IN ("AZ") THEN "Arizona (AZ)"
      ELSE "Other"
    END

In "Subcontractors", we'll also need a calculated field with the same name and values, so we'll create a "Standard State" field, and give it the formula:

    CASE
      WHEN Province_or_state IN ("Massachusetts") THEN "Massachusetts (MA)"
      ELSE "Other"
    END

As mentioned above, we _had to sacrifice Connecticut and put its data with "Other"_ to get around the Google Data Studio Left Join Only Limitation.

Now the magic of blended filters
-----

* Your filter, and both your scorecards, now needs to use Blended data with a left data source of "Pies Sold" with the "Amount" metric, and right data source of "Subcontractors", using the "Count" metric.
* Your Filter should not use a metric.
* Your "Pies Sold" scorecard should use the "Amount" metric.
* Your "Subcontractors" scorecard should use the "Count" metric.

Trying it
-----

With your dashboard in view mode, it should now be possible to filter your data with a single unified filter:

    | Selection          | Pies Sold | Subcontractors |
    |--------------------|-----------|----------------|
    | (All)              | 685       | 5              |
    | Massachusetts (MA) | 200       | 2              |
    | Louisiana (LA)     | 140       | No data        |
    | Arizona (AZ)       | 45        | No data        |
    | Other              | 300       | 3              |

The 3 in "Other" for Subcontractors includes Connecticut data because we "sacrificed" Connecticut due to the The Google Data Studio Left Join Only Limitation.

Have fun!

Resources
-----

* [About data blending, Join information from multiple sources to get a more unified view of your data, Data Studio Help](https://support.google.com/datastudio/answer/9061420?hl=en)
* [In Google Data Studio, can I simulate an outer join for blended data by creating a dummy datasource with all my values?, StackOverflow, June 1st, 2019](https://stackoverflow.com/questions/56406917/in-google-data-studio-can-i-simulate-an-outer-join-for-blended-data-by-creating)
* [Is there no way to do any other table join than a Left Join?, AdvertiserCommunity](https://www.en.advertisercommunity.com/t5/Data-Studio/Is-there-no-way-to-do-any-other-table-join-than-a-Left-Join/td-p/1771962) -- link no longer working as of April 17, 2021.

<!-- lang: fr -->

[Google Data Studio](https://datastudio.google.com/) est un service gratuit qui vous permet de créer des tableaux de bord à partir de plusieurs sources de données, surtout celles de Google, mais aussi des bases de données. Les données peuvent être filtrées par date et par d'autres « dimensions ».

Connaissances préalables
-----

Cet article suppose que vous savez déjà comment créer des bases de données, comment les connecter à des tableaux de bord Google Data Studio, et comment afficher des données et des filtres dans Google Data Studio.

Prémisse
-----

Considérez cette table de base de données :

    Table "Pies_Sold"

    | State | Amount |
    |-------|--------|
    | MA    | 200    |
    | LA    | 140    |
    | AZ    | 45     |
    | Other | 300    |

Si nous fournissions la source de données ci-dessus à Google Data Studio, nous pourrions afficher un « scorecard » (tableau de pointage) indiquant qu'un total de 685 tartes ont été vendues (200 + 140 + 45 + 300), mais nous pourrions aussi fournir un filtre « State » qui afficherait « MA », « LA », « AZ » et « Other ».

Sélectionner « LA », par exemple, afficherait 140.

Considérez maintenant cette deuxième table :

    Table "Subcontractors"

    | Province_or_state | Count |
    |-------------------|-------|
    | Massachusetts     | 2     |
    | Connecticut       | 1     |
    | OTHER             | 2     |

Nous pourrions maintenant afficher un deuxième « scorecard » indiquant un total de 5 sous-traitants, et le filtrer par « Massachusetts », « Connecticut » ou « OTHER ».

Pour suivre
-----

Pour suivre, vous pouvez créer une machine virtuelle avec MySQL et y ajouter les données ci-dessus :

    create database datablending;
    use datablending;
    CREATE TABLE Pies_Sold (State VARCHAR(6), Amount INT);
    CREATE TABLE Subcontractors(Province_or_state VARCHAR(16), Count INT);
    INSERT INTO Pies_Sold VALUES ('MA', 200);
    INSERT INTO Pies_Sold VALUES ('LA', 140);
    INSERT INTO Pies_Sold VALUES ('AZ', 45);
    INSERT INTO Pies_Sold VALUES ('Other', 300);
    INSERT INTO Subcontractors VALUES ('Massachusetts', 2);
    INSERT INTO Subcontractors VALUES ('Connecticut', 1);
    INSERT INTO Subcontractors VALUES ('OTHER', 2);

Assurez-vous que cette base de données est accessible à tous (sur une machine virtuelle temporaire, par exemple), allez à [Google Data Studio](https://datastudio.google.com/), et créez un nouveau rapport vide nommé « datablending ».

Dans ce rapport, ajoutez vos deux tables comme deux sources de données, et ajoutez-les à votre rapport (le bouton « Add to report » peut mettre une minute à apparaître).

Construire votre rapport
-----

À ce stade, nous pouvons utiliser la fonction « Add a chart » pour ajouter deux « Scorecards » :

* « Amount » de « Pies_Sold »
* « Count » de « Subcontractors »

Nous voulons maintenant les filtrer par État; nous pouvons donc cliquer sur le bouton « Add a filter » (une pyramide inversée), et créer deux filtres :

* « State », qui filtre « Pies_Sold »
* « Province_or_state », qui filtre « Subcontractors »

Le problème
-----

Lorsque vous affichez votre rapport (« View ») maintenant, vous pouvez filtrer les tartes vendues par État, et vous pouvez filtrer les sous-traitants par province ou État, _mais pas les deux en même temps_.

Nous aimerions un filtre qui combine les deux, un filtre « combiné » (blended) qui nous permettrait de sélectionner « Massachusetts (MA) » et d'afficher 200 tartes vendues et 2 sous-traitants, par exemple.

Bien sûr, nous devons imaginer que nous n'avons pas créé ces données nous-mêmes, et même que nous n'y avons pas accès en écriture; peut-être sommes-nous employés d'une entreprise qui vient d'en acquérir une autre, et nous a-t-on demandé de fournir un tableau de bord à notre PDG globe-trotteur. Peut-être voulons-nous combiner des données de plusieurs sources, réparties dans plusieurs systèmes comme Google Analytics et des bases de données.

Ajouter des champs à nos sources de données
-----

Le premier problème est que nos champs d'État (qui correspondent à des colonnes MySQL) sont incompatibles :

* ils ont des noms différents (State et Province_or_state);
* les mêmes valeurs sont étiquetées différemment (« MA » et « Massachusetts »);
* les deux champs ont des valeurs qui n'existent pas dans le champ correspondant de l'autre table (Pies Sold a LA (Louisiane), et Subcontractors a Connecticut).

Première étape, sélectionner votre source de données de base
-----

Dans un monde idéal, nous aimerions concevoir un filtre combiné qui fournirait les données suivantes (divulgâcheur : ce n'est pas possible) :

| État  | Tartes vendues | Sous-traitants |
|-------|-----------|----------------|
| MA    | 200       | 2              |
| CT    | 0         | 1              |
| LA    | 140       | 0              |
| AZ    | 45        | 0              |
| Autre | 300       | 2              |

Ceci prend des données de deux sources : « Pies sold », la première, ou celle de « gauche », et « Subcontractors », la deuxième, ou celle de « droite ».

Ce que nous aimerions faire, c'est récupérer les États des deux sources de données et les combiner, que les colonnes existent dans les deux sources (comme Massachusetts/MA, Other), dans celle de « gauche » (AZ), ou dans celle de droite seulement (Connecticut/CT).

Ce que nous venons de décrire s'appelle une _jointure externe_ (outer join), parce que nous utilisons les données de l'intersection des sources de gauche et de droite, puis nous _allons vers l'extérieur_, vers les colonnes qui n'existent que dans la source de gauche, ou que dans celle de droite.

La limite de Google Data Studio : jointures à gauche seulement
-----

Contrairement à une _jointure externe_, qui utilise les colonnes des sources de gauche et de droite, une _jointure à gauche_ (left join) n'utilise que les colonnes qui sont dans la source de gauche et, si elles existent aussi dans la source de droite, les utilise également, _mais ignore complètement toutes les données qui ne sont que dans la source de droite_ (comme Connecticut/CT dans cet exemple, si notre source de droite est la table « Subcontractors »).

Au moment d'écrire ces lignes, [Google Data Studio ne semble prendre en charge que les jointures à gauche](https://support.google.com/datastudio/answer/9061420?hl=en).

(Une publication sur AdvertiseCommunity, « Is there no way to do any other table join than a Left Join? », supprimée depuis, avait une réponse acceptée datant de juillet 2018 qui suggérait d'utiliser « BigQuery » de Google comme intergiciel entre vos sources de données et Google Data Studio; vous pourriez aussi construire votre propre intergiciel pour contourner cette limite de Google Data Studio; ces solutions dépassent toutefois le cadre du présent article.)

Première étape, choisir votre source de données de base et la façon de représenter vos données
-----

Comme les colonnes suivantes sont communes à vos tables « Pies sold » et « Subcontractors », nous pouvons les faire apparaître dans vos données combinées quoi que vous fassiez :

* Massachusetts (MA)
* Other

Comme la vie est faite de choix, vous devrez maintenant choisir si vos données combinées comprendront la Louisiane (LA) et l'Arizona (AZ) (Pies) **ou** le Connecticut (CT) (Subcontractors). Si vous choisissez Pies comme source de données de base, le Connecticut (CT) devra être regroupé avec « Other »; si vous choisissez Subcontractors, la Louisiane (LA) et l'Arizona (AZ) devront être regroupés avec « Other ».

Dans notre exemple, nous sacrifierons le Connecticut et regrouperons ses données avec « Other ».

Étape 2, créer des champs calculés ayant le même nom et les mêmes valeurs que vos champs de base
-----

Modifions notre première source de données, « Pies sold », et **ajoutons un champ calculé** nommé « Standard State ». Disons que nous voulons que nos États soient affichés au format « Nom de l'État (abréviation) »; notre formule pourrait être :

    CASE
      WHEN State IN ("MA") THEN "Massachusetts (MA)"
      WHEN State IN ("LA") THEN "Louisiana (LA)"
      WHEN State IN ("AZ") THEN "Arizona (AZ)"
      ELSE "Other"
    END

Dans « Subcontractors », il nous faudra aussi un champ calculé ayant le même nom et les mêmes valeurs; nous créerons donc un champ « Standard State », et lui donnerons la formule :

    CASE
      WHEN Province_or_state IN ("Massachusetts") THEN "Massachusetts (MA)"
      ELSE "Other"
    END

Comme mentionné plus haut, nous _avons dû sacrifier le Connecticut et mettre ses données avec « Other »_ pour contourner la limite de Google Data Studio.

Et maintenant, la magie des filtres combinés
-----

* Votre filtre et vos deux scorecards doivent maintenant utiliser des données combinées (Blended data), avec « Pies Sold » comme source de gauche et la métrique « Amount », et « Subcontractors » comme source de droite et la métrique « Count ».
* Votre filtre ne devrait pas utiliser de métrique.
* Votre scorecard « Pies Sold » devrait utiliser la métrique « Amount ».
* Votre scorecard « Subcontractors » devrait utiliser la métrique « Count ».

L'essayer
-----

Avec votre tableau de bord en mode affichage, il devrait maintenant être possible de filtrer vos données avec un seul filtre unifié :

    | Selection          | Pies Sold | Subcontractors |
    |--------------------|-----------|----------------|
    | (All)              | 685       | 5              |
    | Massachusetts (MA) | 200       | 2              |
    | Louisiana (LA)     | 140       | No data        |
    | Arizona (AZ)       | 45        | No data        |
    | Other              | 300       | 3              |

Le 3 dans « Other » pour Subcontractors comprend les données du Connecticut parce que nous avons « sacrifié » le Connecticut en raison de la limite de Google Data Studio aux jointures à gauche.

Amusez-vous bien!

Ressources
-----

* [About data blending, Join information from multiple sources to get a more unified view of your data, Data Studio Help](https://support.google.com/datastudio/answer/9061420?hl=en)
* [In Google Data Studio, can I simulate an outer join for blended data by creating a dummy datasource with all my values?, StackOverflow, 1er juin 2019](https://stackoverflow.com/questions/56406917/in-google-data-studio-can-i-simulate-an-outer-join-for-blended-data-by-creating)
* [Is there no way to do any other table join than a Left Join?, AdvertiserCommunity](https://www.en.advertisercommunity.com/t5/Data-Studio/Is-there-no-way-to-do-any-other-table-join-than-a-Left-Join/td-p/1771962) -- ce lien ne fonctionne plus depuis le 17 avril 2021.
