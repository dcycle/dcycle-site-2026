---
title:  "What if accounting worked like software development? Command-line, double-entry accounting for agencies"
translated_title: "Et si la comptabilité fonctionnait comme le développement logiciel? La comptabilité en partie double en ligne de commande pour les agences"
date:   2019-03-04
tags:
  - blog
id: 2019-03-04
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
permalink: /blog/2019-03-04/accounting/
redirect_from:
  - /blog/2019-03-04/
---

<!-- lang: en -->

I've always fled my accounting responsibilities, or did the bare minimum, using inadequate tools like spreadsheets, only to be caught up yearly at tax time having to apologize to my dumbfounded accountant.

My situation at Dcycle is typical: multiple freelancers, multiple clients and projects, multiple accounts in multiple currencies, services paid in advance, sales taxes, prepaid credit cards, expense accounts, salaries with payroll deductions, employer-paid payroll taxes...

My accountant has tried to get me to use one of the software-as-a-service proprietary, paid, GUI-based software packages which promise to make things quick and easy, but I just can't get my head around those: their file structures don't seem to adhere to open standards, they seem very opinionated and their APIs sometimes seem like an afterthought.

I've always been telling myself there has to be a better way, and I think I just might have found it.

My accounting software requirements
-----

I started out with a shopping list of requirements for accounting software:

* **Open source**: as a Drupal developer, I am used to working within the context of open source communities, even getting my hands dirty and proposing fixes to functionality which doesn't fit my needs.
* **Command-line or API-first**: As a developer, I often feel lost in graphical user interfaces. Those are fine as long as they are built on the foundation of a well-documented API or command line tools, but any software with a GUI-first interface is not for me.
* **Double-entry**: I think of my accounting as a series of sum-zero journal entries. This, in my experience, is extremely flexible and scalable. The Ledger-Cli software which I will introduce below has [a good introduction to double-entry accounting](https://www.ledger-cli.org/3.0/doc/ledger3.html#Fat_002dfree-Accounting).
* **Unopinionated**: I want my accounting software to make no assumptions about currencies, inventories, accounts, or naming. All I want to do is make a series of sum-zero journal entries to any arbitrary account (CAD bank account, USD prepaid visa, Client X prepaid services, Taxes owed to the government...), define the exchange rate into my home currency, and get an error only if things don't balance out.
* **Invoicing and reporting automation between parties**: longer-term, I'm looking for a system which scales enough to allow my freelancers and employees to submit invoices, hourly reports and expense accounts in a format which can automate much of the accounting process: if sub-contractor A submits an hourly report for Client X, I want to automatically generate an invoice for Client X with few (if any) manual steps. Similarly, when I get an invoice from sub-contractor A, my accounting software should confirm it's for the correct number of hours.

Ledger-Cli
-----

[Ledger-Cli](https://github.com/ledger/ledger) seems to be a good candidate for all of the above requirements. I [dockerized it here](http://hub.docker.com/r/dcycle/ledger) to be able to use it on any machine with Docker installed, without further dependencies or steps.

Ledger-Cli is actively maintained with many contributors, users, and commits.

The lowdown
-----

Ledger-Cli does not have a database, it simply validates input files and displays their data as reports. The is great because:

* Accounting files can pass or fail, just like code.
* Accounting files can be version-controlled in git repos.
* Changes to git repos can trigger continuous integration tests, just like code.
* Multiple collaborators can work on the files, using the same techniques used to collaborate on computer code.

Basic accounting principles
-----

We will use the following principles in our accounting (some examples follow):

* Assets should equal liabilities plus income minus expenses.
* Reporting is done in a single currency.
* Every journal entry should even out.
* Income includes accounts receivable.
* Expenses include accounts payable.

This will be clearer with a simple example:

* Your income is 5,000USD plus 5,000CAD (where 1CAD = 0.75USD), or which you still are expecting 2,500USD.
* Your only expense is 500USD for hosting fees, of which you paid 250USD; the remainder (250USD) being payable.
* Your assets are 2,500USD accounts receivable.
* Your liabilities are 250USD for hosting.

Here is what this looks like in a balance sheet:

    Balance sheet (all amounts in USD)

    * Income *

    USA income           5,000
    Canadian income      3,750
    --------------------------
    Total                8,750

    * Expenses *

    Hosting                500

    * Assets *

    Bank account         6,000
    Accounts receivable  2,500
    --------------------------
    Total                8,500

    * Liabilities *

    Accounts payable       250

In this example, your bank account contains what you were actually paid for your services minus the portion of your hosting bill you paid (5,000CAD @ $.75 + $2,500 - $250 = $6,000) . Assets ($8,500) should equal liabilities ($250) plus income  ($8,750) minus expenses ($500).

Getting this to work with Ledger-Cli
-----

The only requirements to follow along are:

* you should have [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running on your machine;
* you should be comfortable using the command line (Terminal in mac OS), or at least willing to try.
* you should use some sort of plain text editor (not Microsoft Word!).

Let's get started!

The basic building blocks for a balance sheet like the one in the above example are **journal entries**. Each journal entry is a list 2 or more operations which equal zero.

In Ledger-Cli, your journal entries reside in one or more file. Let's create a journal entries file:

    mkdir -p ~/Desktop/ledger-cli-demo/my-company
    touch ~/Desktop/ledger-cli-demo/my-company/journal.dat

The above code creates an empty file called `journal.dat`. In that file, use your plain-text editor to put the following:

    2019/01/01 * Invoice 1
        Assets:receivable     $5,000.00
        Income:income

    2019/01/01 * Invoice 2
        Assets:receivable     5000 CAD @ $.75
        Income:income

    2019/01/12 * Payment
        Assets:receivable     -5000 CAD @ $.75
        Assets:bankAccount

    2019/01/12 * Payment
        Assets:receivable     -$2500
        Assets:bankAccount

    2019/01/15 * Hosting
        Liabilities:payable   -$500
        Expenses:hosting

    2019/01/15 * Hosting
        Liabilities:payable   $250
        Assets:bankAccount

We mentioned earlier that each journal entry must equal zero, so how does this work here? The system will automatically calculate what it takes to balance the amounts if you leave an entry blank. For example, our entries for invoice 1 and invoice 2 could well be written:

    2019/01/01 * Invoice 1
        Assets:receivable     $5,000.00
        Income:income        -$5,000.00

    2019/01/01 * Invoice 2
        Assets:receivable     5000 CAD @ $.75
        Income:income        -$3,750
    ...

So what are we saying in this file? We have six journal entries:

First, we issued Invoice 1 which adds $5,000 to a category called Assets and a subcategory called receivables, and _removes_ $5,000 from a category called Income and sub-category called Income.

One thing to note here is that you can call your categories whatever you want, and have as many levels of subcategories as you want. "Assets" and "Income" might mean something to us, but for the application, it's just another word. If we want to further fine-tune our "receivable" subcategory, we could have something like `Assets:receivable:client1:invoice2` or whatever we want.

So we were saying that Invoice 1 adds $5,000 to our assets and removes $5,000 from our income. _Wait a minute? Removes incomes?_  This is well explained in the [Ledger-Cli documentation](https://www.ledger-cli.org/3.0/doc/ledger3.html):

_"Why is the Income a negative figure? When you look at the balance totals for your ledger, you may be surprised to see that Expenses are a positive figure, and Income is a negative figure. It may take some getting used to, but to properly use a general ledger you must think in terms of how money moves. Rather than Ledger “fixing” the minus signs, let’s understand why they are there._

_"When you earn money, the money has to come from somewhere. Let’s call that somewhere “society”. In order for society to give you an income, you must take money away (withdraw) from society in order to put it into (make a payment to) your bank. When you then spend that money, it leaves your bank account (a withdrawal) and goes back to society (a payment). This is why Income will appear negative—it reflects the money you have drawn from society—and why Expenses will be positive—it is the amount you’ve given back."_

A second invoice is much the same but removes $3,750 from our income and adds the equivalent 5000 CAD to our receivables.

Our fictional Canadian client then paid 5000 CAD in full, which removes 5000 CAD from our receivables and adds the equivalent $3,750 to our bank account (this is not explicitly specified, but is calculated from the exchange rate).

Our U.S. client pays _part_ of their invoice, $2,500, removing $2,500 from our receivables and adding $2,500 to our bank account, leaving $2,500 in our receivables.

Our last two journal entries are $500 going from our liabilities to our hosting expenses; and then half of that is taken from our bank account and added back to our liabilities.

Let's see this in action!

    cd ~/Desktop/ledger-cli-demo && docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat balance
           $8,500.00  Assets
           $6,000.00    bankAccount
           $2,500.00    receivable
             $500.00  Expenses:hosting
          $-8,750.00  Income:income
            $-250.00  Liabilities:payable
    --------------------
                   0

Great, everything balances out!

There is a bunch of other commands you can experiment with to get different reports:

    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat register
    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat register hosting
    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat balance hosting

Your accounting files are your source of the truth
-----

One thing I love about Ledger-Cli is that it does not attempt to track your data, modify it, or indeed help you in any way. Your files _are_ your data. There is no database! This means that your accounting files _act just like computer code_:

* You can track them in a version control system, but you don't have to;
* You can collaborate on them with a team, but you don't have to;
* You can use continuous integration to confirm they balance at every commit on every branch, but you don't have to.

Collaborating between parties (slaying the dreaded PDF file)
-----

If you work with several freelancers, chances are they are sending you their timetracking and invoices in PDF, Word or Excel files. There is no way to automate the management of these, you need to manually enter that data into your accounting software. Urgh!

Instead, we can benefit from one of Ledger-Cli's features: _the abitility to generate reports based on more than one input_.

Let's come back to our company's `journal.dat` example. This is probably something you want to version-control and give access to different people in your organization, and your accountant. However, there might be some sensitive data in there that you don't want your freelancers to have access to.

Imagine, then, that each of your freelancers has their own git repo which represents their relationship with your organization, and in it, their own journal:

    mkdir -p ~/Desktop/ledger-cli-demo/jane-doe
    touch ~/Desktop/ledger-cli-demo/jane-doe/journal.dat

In our example, people in your organization might have access to ~/Desktop/ledger-cli-demo/my-company _and_ ~/Desktop/ledger-cli-demo/jane-doe, and your freelancer would only have access to ~/Desktop/ledger-cli-demo/jane-doe (in addition to `journal.dat`, that repo might also contain the freelancer's tax numbers, coordinates, and any other information pertaining to their relationship with your organization).

Now what if you _required_ that anyone working with you logged their hours and provided their invoices in a specific format? In `~/Desktop/ledger-cli-demo/jane-doe/journal.dat`, put:

    2019/01/01
        Client1:ticket1          8 HOURS
        jane-doe:hours-due

In this file, our freelancer just reported working 8 hours for ticket 1 for Client1.

So now we can generate a report for our dedicated freelancer Jane Doe (who works on New Year's Day, no less):

    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat balance
             8 HOURS  Client1:ticket1
            -8 HOURS  jane-doe:hours-due
    --------------------
                   0

We can see that you have worked 8 hours for Client1, and 8 hours payable to your freelancer.

I'll leave it as an exercise for the reader to imagine how you manage several freelancers, clients, and projects.

When your freelancer invoices you and you pay her, that information can be added to ./jane-doe/journal.dat:

    2019/01/01
        Client1:ticket1          8 HOURS
        jane-doe:hours-due

    2019/02/01 * Invoice 123456
        jane-doe:hours-due       8 HOURS @ $50
        jane-doe:amount-due

    2019/03/01 * Payment by transfer 234567
        jane-doe:amount-due      400$
        jane-doe:amount-paid

Running this through a report will tell you that you've paid your freelancer $400 for 8 hours of work:

    $ docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat balance
                 8 HOURS  Client1:ticket1
                   -400$  jane-doe:amount-paid
    --------------------
                   -400$
                 8 HOURS

The result corresponds exactly to the reality here: you're out $400 but you have 8 hours which you can charge to your client.

When you invoice and get paid by your client (forget not, we are in the realm of the hypothetical here), you can add that information to ./my-company/journal.dat:

    2019/02/01 * Invoice XYZ-123
        Income:client-1                -$600
        Assets:receivable:client-1

    2019/02/01 * Invoice XYZ-123
        Client1:ticket1                -8 HOURS
        Client1:invoiced

    2019/03/01 * Payment by transfer 234567
        jane-doe:amount-paid          400$
        Assets:bankAccount

    2019/03/01 * Payment by transfer 98765
        Assets:receivable:client-1     -600$
        Assets:bankAccount

Let's build a report _combining_ your main journal and the one sent to you by your freelancer:

    cd ~/Desktop/ledger-cli-demo && docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat -f /data/my-company/journal.dat balance
               8,700.00$  Assets
               6,200.00$    bankAccount
               2,500.00$    receivable
                 8 HOURS  Client1:invoiced
                 500.00$  Expenses:hosting
              -9,350.00$  Income
                -600.00$    client-1
              -8,750.00$    income
                -250.00$  Liabilities:payable
    --------------------
                -400.00$
                 8 HOURS

There's a lot going on this report, but it tells us a lot about our business:

* We now have $6200 in the bank.
* We have invoiced Client1 for 8 HOURS.
* Our income from client 1 is $600.
* We don't see any trace of Jane Doe in the report, that's because she has been paid for everything she did.
* Over the course of period, a total of 8 HOURS were worked.

Conclusion
-----

The above is just an example, and could probably benefit from better categorization; however, we can see the power of a having a simple system with clear rules, along with a tight process.

This type of setup can be scalable as well: if dozens of freelancers use the same system, as well as clients and partners, using a clear naming scheme, productivity gains could be obtained, freeing us from the opportunity cost and potential errors associated with highly manual accounting a lot of us do now.

Furthermore, because this is all command-line based, it is highly scriptable, and nothing would prevent a decent developer with time on their hands to add a snazzy GUI on top of it.

<!-- lang: fr -->

J'ai toujours fui mes responsabilités comptables, ou fait le strict minimum avec des outils inadéquats comme des feuilles de calcul, pour me faire rattraper chaque année au moment des impôts et devoir m'excuser auprès de mon comptable abasourdi.

Ma situation chez Dcycle est typique : plusieurs pigistes, plusieurs clients et projets, plusieurs comptes en plusieurs devises, des services payés d'avance, des taxes de vente, des cartes de crédit prépayées, des comptes de dépenses, des salaires avec retenues à la source, des charges sociales payées par l'employeur...

Mon comptable a essayé de me faire utiliser un de ces logiciels-services propriétaires, payants et à interface graphique qui promettent de rendre les choses rapides et faciles, mais je n'arrive tout simplement pas à m'y faire : leurs structures de fichiers ne semblent pas respecter de standards ouverts, ils semblent très rigides, et leurs API ont parfois l'air d'avoir été ajoutées après coup.

Je me suis toujours dit qu'il devait y avoir une meilleure façon, et je pense l'avoir peut-être trouvée.

Mes exigences pour un logiciel de comptabilité
-----

J'ai commencé par une liste d'exigences pour un logiciel de comptabilité :

* **Code source ouvert** : comme développeur Drupal, j'ai l'habitude de travailler dans le contexte de communautés à code source ouvert, et même de mettre la main à la pâte et de proposer des correctifs à des fonctionnalités qui ne répondent pas à mes besoins.
* **Ligne de commande ou API d'abord** : comme développeur, je me sens souvent perdu dans les interfaces graphiques. Elles conviennent tant qu'elles reposent sur une API bien documentée ou des outils en ligne de commande, mais un logiciel conçu d'abord autour de son interface graphique n'est pas pour moi.
* **Partie double** : je vois ma comptabilité comme une série d'écritures de journal à somme nulle. D'après mon expérience, c'est extrêmement souple et évolutif. Le logiciel Ledger-Cli, que je présenterai plus bas, offre [une bonne introduction à la comptabilité en partie double](https://www.ledger-cli.org/3.0/doc/ledger3.html#Fat_002dfree-Accounting).
* **Sans idées préconçues** : je veux que mon logiciel de comptabilité ne fasse aucune supposition sur les devises, les inventaires, les comptes ou les noms. Tout ce que je veux, c'est faire une série d'écritures à somme nulle dans n'importe quel compte arbitraire (compte bancaire en CAD, visa prépayée en USD, services prépayés du client X, taxes dues au gouvernement...), définir le taux de change vers ma devise, et obtenir une erreur seulement si les choses ne s'équilibrent pas.
* **Automatisation de la facturation et des rapports entre parties** : à plus long terme, je cherche un système assez évolutif pour permettre à mes pigistes et employés de soumettre des factures, des relevés d'heures et des comptes de dépenses dans un format qui peut automatiser une bonne partie du processus comptable : si le sous-traitant A soumet un relevé d'heures pour le client X, je veux générer automatiquement une facture pour le client X avec peu (ou pas) d'étapes manuelles. De même, lorsque je reçois une facture du sous-traitant A, mon logiciel de comptabilité devrait confirmer qu'elle correspond au bon nombre d'heures.

Ledger-Cli
-----

[Ledger-Cli](https://github.com/ledger/ledger) semble être un bon candidat pour toutes les exigences ci-dessus. Je l'ai [mis dans une image Docker ici](http://hub.docker.com/r/dcycle/ledger) pour pouvoir l'utiliser sur toute machine où Docker est installé, sans autres dépendances ni étapes.

Ledger-Cli est activement maintenu, avec de nombreux contributeurs, utilisateurs et commits.

L'essentiel
-----

Ledger-Cli n'a pas de base de données; il ne fait que valider des fichiers d'entrée et afficher leurs données sous forme de rapports. C'est formidable parce que :

* Les fichiers comptables peuvent réussir ou échouer, tout comme le code.
* Les fichiers comptables peuvent être versionnés dans des dépôts git.
* Les changements aux dépôts git peuvent déclencher des tests d'intégration continue, tout comme le code.
* Plusieurs collaborateurs peuvent travailler sur les fichiers, avec les mêmes techniques que pour collaborer sur du code informatique.

Principes comptables de base
-----

Nous utiliserons les principes suivants dans notre comptabilité (des exemples suivent) :

* L'actif devrait être égal au passif plus les revenus moins les dépenses.
* Les rapports sont faits dans une seule devise.
* Chaque écriture de journal devrait s'équilibrer.
* Les revenus comprennent les comptes à recevoir.
* Les dépenses comprennent les comptes à payer.

Ce sera plus clair avec un exemple simple :

* Vos revenus sont de 5 000 USD plus 5 000 CAD (où 1 CAD = 0,75 USD), dont vous attendez encore 2 500 USD.
* Votre seule dépense est de 500 USD en frais d'hébergement, dont vous avez payé 250 USD; le reste (250 USD) est à payer.
* Votre actif est de 2 500 USD en comptes à recevoir.
* Votre passif est de 250 USD pour l'hébergement.

Voici à quoi cela ressemble dans un bilan :

    Balance sheet (all amounts in USD)

    * Income *

    USA income           5,000
    Canadian income      3,750
    --------------------------
    Total                8,750

    * Expenses *

    Hosting                500

    * Assets *

    Bank account         6,000
    Accounts receivable  2,500
    --------------------------
    Total                8,500

    * Liabilities *

    Accounts payable       250

Dans cet exemple, votre compte bancaire contient ce que vous avez réellement reçu pour vos services moins la portion de votre facture d'hébergement que vous avez payée (5 000 CAD à 0,75 $ + 2 500 $ - 250 $ = 6 000 $). L'actif (8 500 $) devrait être égal au passif (250 $) plus les revenus (8 750 $) moins les dépenses (500 $).

Faire fonctionner cela avec Ledger-Cli
-----

Les seules exigences pour suivre sont :

* vous devriez avoir [Docker Desktop](https://www.docker.com/products/docker-desktop) installé et en marche sur votre machine;
* vous devriez être à l'aise avec la ligne de commande (Terminal dans mac OS), ou du moins prêt à essayer.
* vous devriez utiliser un éditeur de texte brut (pas Microsoft Word!).

Commençons!

Les éléments de base d'un bilan comme celui de l'exemple ci-dessus sont les **écritures de journal**. Chaque écriture de journal est une liste de 2 opérations ou plus dont la somme est zéro.

Dans Ledger-Cli, vos écritures de journal se trouvent dans un ou plusieurs fichiers. Créons un fichier d'écritures de journal :

    mkdir -p ~/Desktop/ledger-cli-demo/my-company
    touch ~/Desktop/ledger-cli-demo/my-company/journal.dat

Le code ci-dessus crée un fichier vide nommé `journal.dat`. Dans ce fichier, avec votre éditeur de texte brut, mettez ceci :

    2019/01/01 * Invoice 1
        Assets:receivable     $5,000.00
        Income:income

    2019/01/01 * Invoice 2
        Assets:receivable     5000 CAD @ $.75
        Income:income

    2019/01/12 * Payment
        Assets:receivable     -5000 CAD @ $.75
        Assets:bankAccount

    2019/01/12 * Payment
        Assets:receivable     -$2500
        Assets:bankAccount

    2019/01/15 * Hosting
        Liabilities:payable   -$500
        Expenses:hosting

    2019/01/15 * Hosting
        Liabilities:payable   $250
        Assets:bankAccount

Nous avons mentionné plus tôt que chaque écriture de journal doit être égale à zéro; comment cela fonctionne-t-il donc ici? Le système calculera automatiquement ce qu'il faut pour équilibrer les montants si vous laissez une entrée vide. Par exemple, nos écritures pour les factures 1 et 2 pourraient très bien s'écrire :

    2019/01/01 * Invoice 1
        Assets:receivable     $5,000.00
        Income:income        -$5,000.00

    2019/01/01 * Invoice 2
        Assets:receivable     5000 CAD @ $.75
        Income:income        -$3,750
    ...

Que disons-nous donc dans ce fichier? Nous avons six écritures de journal :

D'abord, nous avons émis la facture 1 (Invoice 1), qui ajoute 5 000 $ à une catégorie nommée Assets et à une sous-catégorie nommée receivables, et _retire_ 5 000 $ d'une catégorie nommée Income et d'une sous-catégorie nommée Income.

Il faut noter ici que vous pouvez nommer vos catégories comme vous voulez, et avoir autant de niveaux de sous-catégories que vous voulez. « Assets » (actif) et « Income » (revenus) signifient peut-être quelque chose pour nous, mais pour l'application, ce ne sont que des mots comme les autres. Si nous voulons raffiner davantage notre sous-catégorie « receivable », nous pourrions avoir quelque chose comme `Assets:receivable:client1:invoice2` ou ce que nous voulons.

Nous disions donc que la facture 1 ajoute 5 000 $ à notre actif et retire 5 000 $ de nos revenus. _Un instant! Elle retire des revenus?_ C'est bien expliqué dans la [documentation de Ledger-Cli](https://www.ledger-cli.org/3.0/doc/ledger3.html) :

_« Pourquoi les revenus sont-ils un chiffre négatif? Lorsque vous regardez les soldes totaux de votre grand livre, vous serez peut-être surpris de voir que les dépenses sont un chiffre positif, et les revenus un chiffre négatif. Il faut peut-être un certain temps pour s'y habituer, mais pour bien utiliser un grand livre, vous devez penser à la façon dont l'argent se déplace. Plutôt que Ledger « corrige » les signes moins, comprenons pourquoi ils sont là._

_« Lorsque vous gagnez de l'argent, cet argent doit venir de quelque part. Appelons ce quelque part la « société ». Pour que la société vous donne un revenu, vous devez prendre de l'argent (faire un retrait) à la société pour le mettre dans votre banque (y faire un paiement). Lorsque vous dépensez ensuite cet argent, il quitte votre compte bancaire (un retrait) et retourne à la société (un paiement). C'est pourquoi les revenus apparaissent en négatif (ils reflètent l'argent que vous avez tiré de la société) et les dépenses en positif (c'est le montant que vous avez redonné). »_

Une deuxième facture fonctionne à peu près de la même façon, mais retire 3 750 $ de nos revenus et ajoute l'équivalent de 5000 CAD à nos comptes à recevoir.

Notre client canadien fictif a ensuite payé 5000 CAD en totalité, ce qui retire 5000 CAD de nos comptes à recevoir et ajoute l'équivalent de 3 750 $ à notre compte bancaire (ce n'est pas précisé explicitement, mais calculé à partir du taux de change).

Notre client américain paie _une partie_ de sa facture, 2 500 $, ce qui retire 2 500 $ de nos comptes à recevoir et ajoute 2 500 $ à notre compte bancaire, laissant 2 500 $ dans nos comptes à recevoir.

Nos deux dernières écritures de journal sont 500 $ qui passent de notre passif à nos frais d'hébergement; puis la moitié de ce montant est prise de notre compte bancaire et rajoutée à notre passif.

Voyons cela en action!

    cd ~/Desktop/ledger-cli-demo && docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat balance
           $8,500.00  Assets
           $6,000.00    bankAccount
           $2,500.00    receivable
             $500.00  Expenses:hosting
          $-8,750.00  Income:income
            $-250.00  Liabilities:payable
    --------------------
                   0

Super, tout s'équilibre!

Il y a un tas d'autres commandes avec lesquelles vous pouvez expérimenter pour obtenir différents rapports :

    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat register
    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat register hosting
    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/my-company/journal.dat balance hosting

Vos fichiers comptables sont votre source de vérité
-----

Une chose que j'adore de Ledger-Cli, c'est qu'il ne tente pas de suivre vos données, de les modifier, ni même de vous aider d'aucune façon. Vos fichiers _sont_ vos données. Il n'y a pas de base de données! Cela signifie que vos fichiers comptables _se comportent exactement comme du code informatique_ :

* Vous pouvez les suivre dans un système de contrôle de version, mais vous n'êtes pas obligé;
* Vous pouvez y collaborer en équipe, mais vous n'êtes pas obligé;
* Vous pouvez utiliser l'intégration continue pour confirmer qu'ils s'équilibrent à chaque commit de chaque branche, mais vous n'êtes pas obligé.

Collaborer entre parties (terrasser le redoutable fichier PDF)
-----

Si vous travaillez avec plusieurs pigistes, il y a de bonnes chances qu'ils vous envoient leurs feuilles de temps et leurs factures en fichiers PDF, Word ou Excel. Il n'y a aucun moyen d'en automatiser la gestion; vous devez saisir ces données manuellement dans votre logiciel de comptabilité. Beurk!

À la place, nous pouvons profiter d'une des fonctionnalités de Ledger-Cli : _la capacité de générer des rapports à partir de plus d'une entrée_.

Revenons à l'exemple du `journal.dat` de notre entreprise. C'est probablement quelque chose que vous voulez versionner, et auquel vous voulez donner accès à différentes personnes de votre organisation et à votre comptable. Cependant, il peut s'y trouver des données sensibles auxquelles vous ne voulez pas que vos pigistes aient accès.

Imaginez donc que chacun de vos pigistes a son propre dépôt git, qui représente sa relation avec votre organisation, et qui contient son propre journal :

    mkdir -p ~/Desktop/ledger-cli-demo/jane-doe
    touch ~/Desktop/ledger-cli-demo/jane-doe/journal.dat

Dans notre exemple, les personnes de votre organisation pourraient avoir accès à ~/Desktop/ledger-cli-demo/my-company _et_ à ~/Desktop/ledger-cli-demo/jane-doe, et votre pigiste n'aurait accès qu'à ~/Desktop/ledger-cli-demo/jane-doe (en plus de `journal.dat`, ce dépôt pourrait aussi contenir les numéros de taxes de la pigiste, ses coordonnées, et tout autre renseignement concernant sa relation avec votre organisation).

Et si vous _exigiez_ que toute personne qui travaille avec vous consigne ses heures et fournisse ses factures dans un format précis? Dans `~/Desktop/ledger-cli-demo/jane-doe/journal.dat`, mettez :

    2019/01/01
        Client1:ticket1          8 HOURS
        jane-doe:hours-due

Dans ce fichier, notre pigiste vient de déclarer 8 heures de travail au billet 1 pour Client1.

Nous pouvons donc maintenant générer un rapport pour notre pigiste dévouée Jane Doe (qui travaille le jour de l'An, rien de moins) :

    docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat balance
             8 HOURS  Client1:ticket1
            -8 HOURS  jane-doe:hours-due
    --------------------
                   0

Nous voyons qu'il y a 8 heures travaillées pour Client1, et 8 heures à payer à votre pigiste.

Je laisse au lecteur l'exercice d'imaginer comment gérer plusieurs pigistes, clients et projets.

Lorsque votre pigiste vous facture et que vous la payez, cette information peut être ajoutée à ./jane-doe/journal.dat :

    2019/01/01
        Client1:ticket1          8 HOURS
        jane-doe:hours-due

    2019/02/01 * Invoice 123456
        jane-doe:hours-due       8 HOURS @ $50
        jane-doe:amount-due

    2019/03/01 * Payment by transfer 234567
        jane-doe:amount-due      400$
        jane-doe:amount-paid

Un rapport vous indiquera que vous avez payé 400 $ à votre pigiste pour 8 heures de travail :

    $ docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat balance
                 8 HOURS  Client1:ticket1
                   -400$  jane-doe:amount-paid
    --------------------
                   -400$
                 8 HOURS

Le résultat correspond exactement à la réalité : vous avez dépensé 400 $, mais vous avez 8 heures que vous pouvez facturer à votre client.

Lorsque vous facturez votre client et qu'il vous paie (n'oubliez pas que nous sommes ici dans le domaine de l'hypothétique), vous pouvez ajouter cette information à ./my-company/journal.dat :

    2019/02/01 * Invoice XYZ-123
        Income:client-1                -$600
        Assets:receivable:client-1

    2019/02/01 * Invoice XYZ-123
        Client1:ticket1                -8 HOURS
        Client1:invoiced

    2019/03/01 * Payment by transfer 234567
        jane-doe:amount-paid          400$
        Assets:bankAccount

    2019/03/01 * Payment by transfer 98765
        Assets:receivable:client-1     -600$
        Assets:bankAccount

Construisons un rapport qui _combine_ votre journal principal et celui que vous a envoyé votre pigiste :

    cd ~/Desktop/ledger-cli-demo && docker run --rm -v $PWD:/data dcycle/ledger:1 -f /data/jane-doe/journal.dat -f /data/my-company/journal.dat balance
               8,700.00$  Assets
               6,200.00$    bankAccount
               2,500.00$    receivable
                 8 HOURS  Client1:invoiced
                 500.00$  Expenses:hosting
              -9,350.00$  Income
                -600.00$    client-1
              -8,750.00$    income
                -250.00$  Liabilities:payable
    --------------------
                -400.00$
                 8 HOURS

Il se passe beaucoup de choses dans ce rapport, mais il nous en dit long sur notre entreprise :

* Nous avons maintenant 6200 $ à la banque.
* Nous avons facturé 8 HOURS (heures) à Client1.
* Nos revenus du client 1 sont de 600 $.
* Nous ne voyons aucune trace de Jane Doe dans le rapport; c'est parce qu'elle a été payée pour tout ce qu'elle a fait.
* Au cours de la période, un total de 8 HOURS (heures) ont été travaillées.

Conclusion
-----

Ce qui précède n'est qu'un exemple, qui gagnerait probablement à être mieux catégorisé; on peut toutefois voir la puissance d'un système simple aux règles claires, avec un processus rigoureux.

Ce type de configuration peut aussi être évolutif : si des dizaines de pigistes utilisent le même système, ainsi que des clients et des partenaires, avec un système de noms clair, on pourrait obtenir des gains de productivité, ce qui nous libérerait du coût de renonciation et des erreurs potentielles liés à la comptabilité très manuelle que beaucoup d'entre nous font actuellement.

De plus, comme tout cela se fait en ligne de commande, c'est très facile à scripter, et rien n'empêcherait un bon développeur ayant du temps libre d'y ajouter une belle interface graphique.
