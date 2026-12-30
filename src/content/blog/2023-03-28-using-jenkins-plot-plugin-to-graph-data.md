---
title: Using Jenkins' Plot plugin to graph data
translated_title: "Utiliser le plugin Plot de Jenkins pour représenter des données sur un graphique"
date: 2023-03-28T14:43:30.853Z
id: 2023-03-28
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
tags:
  - blog
permalink: /blog/2023-03-28/jenkins-plot-plugin/
redirect_from:
  - /blog/2023-03-28/
  - /node/2023-03-28/
---

<!-- lang: en -->

Using Jenkins to run periodic tasks, we might end up with useful data we'd like to see over time.

If you have Jenkins running, you can create an example job called "plot test", add an "execute shell" build step, with the following code which prints a random number between 1 and 10:

```
X=$(date +%s); echo $(( ( $X % 10 )  + 1 ))
```

Now if we run this job several times, each console output will look like this:

```
+ X=1680013637
+ echo 8
8
Finished: SUCCESS
```

and

```
+ X=1680013624
+ echo 5
5
Finished: SUCCESS
```

etc.

## Install the Plot plugin

So what if we want to plot these numbers on a graph over time? This is where the Plot plugin comes in.

If you go to /manage/pluginManager/available, and search for "Plot", you should be able to install the Plot plugin. You can select "Install without restart".

## Put your data in a csv file

Go back to your job, and, instead of echoing the random number to console, put the random number in a csv file:

```
set -e
DATE=$(date +%s);
RAND=$(( ( $DATE % 10 )  + 1 ))
echo "random" > rand.csv
echo "$RAND" >> rand.csv
```

## Set up the Plot plugin in your job

In your job's "Post-build actions", select "Plot build data".

* Set Plot group to "Random numbers"
* Set Data series file to "rand.csv"
* Select "Load data from CSV file".

## Test the plot

Save and run your job several times. Select "Plots" in the sidebar and you should be seeing something like this:

![Graph with one line](/assets/uploads/screenshot-2023-03-28-at-10.40.37-am.jpg "Graph with one line")

## Multiple numbers

Modify your job to have two random numbers:

```
set -e
DATE=$(date +%s);
RAND=$(( ( $DATE % 10 )  + 1 ))
RAND2=$(( ( $DATE % 20 )  + 1 ))
echo "random,random2" > rand.csv
echo "$RAND,$RAND2" >> rand.csv
```

Run your job several times, and now you should be seeing something like this in the Plot section:

![Graph with two lines](/assets/uploads/screenshot-2023-03-28-at-10.43.08-am.jpg "Graph with two lines")

<!-- lang: fr -->

En utilisant Jenkins pour exécuter des tâches périodiques, nous pouvons nous retrouver avec des données utiles dont nous aimerions voir l'évolution dans le temps.

Si Jenkins fonctionne chez vous, vous pouvez créer une tâche d'exemple nommée « plot test » et y ajouter une étape « execute shell » avec le code suivant, qui affiche un nombre aléatoire entre 1 et 10 :

```
X=$(date +%s); echo $(( ( $X % 10 )  + 1 ))
```

Maintenant, si nous exécutons cette tâche plusieurs fois, chaque sortie de console ressemblera à ceci :

```
+ X=1680013637
+ echo 8
8
Finished: SUCCESS
```

et

```
+ X=1680013624
+ echo 5
5
Finished: SUCCESS
```

etc.

## Installer le plugin Plot

Et si nous voulions tracer ces nombres sur un graphique dans le temps? C'est là qu'intervient le plugin Plot.

Si vous allez à /manage/pluginManager/available et cherchez « Plot », vous devriez pouvoir installer le plugin Plot. Vous pouvez choisir « Install without restart ».

## Mettre vos données dans un fichier csv

Retournez à votre tâche et, au lieu d'afficher le nombre aléatoire dans la console, mettez-le dans un fichier csv :

```
set -e
DATE=$(date +%s);
RAND=$(( ( $DATE % 10 )  + 1 ))
echo "random" > rand.csv
echo "$RAND" >> rand.csv
```

## Configurer le plugin Plot dans votre tâche

Dans les « Post-build actions » de votre tâche, sélectionnez « Plot build data ».

* Mettez « Random numbers » dans Plot group
* Mettez « rand.csv » dans Data series file
* Sélectionnez « Load data from CSV file ».

## Tester le graphique

Enregistrez et exécutez votre tâche plusieurs fois. Sélectionnez « Plots » dans la barre latérale et vous devriez voir quelque chose comme ceci :

![Graphique avec une ligne](/assets/uploads/screenshot-2023-03-28-at-10.40.37-am.jpg "Graphique avec une ligne")

## Plusieurs nombres

Modifiez votre tâche pour avoir deux nombres aléatoires :

```
set -e
DATE=$(date +%s);
RAND=$(( ( $DATE % 10 )  + 1 ))
RAND2=$(( ( $DATE % 20 )  + 1 ))
echo "random,random2" > rand.csv
echo "$RAND,$RAND2" >> rand.csv
```

Exécutez votre tâche plusieurs fois, et vous devriez maintenant voir quelque chose comme ceci dans la section Plot :

![Graphique avec deux lignes](/assets/uploads/screenshot-2023-03-28-at-10.43.08-am.jpg "Graphique avec deux lignes")
