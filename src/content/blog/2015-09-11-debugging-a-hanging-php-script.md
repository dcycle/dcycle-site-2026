---
title: Debugging a hanging PHP script
translated_title: "Déboguer un script PHP qui fige"
id: 100
image: patent-us37165
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1441994905
tags:
  - blog
permalink: /blog/100/debugging-hanging-php-script/
redirect_from:
  - /blog/100/
  - /node/100/
---

<!-- lang: en -->

I installed a script called `test.php` on a Vagrant box with CentOS 6.x and PHP 5.3. I made my script available at `http://example.local/test.php` and it contains:

    <?php

    function whatever() {
      sleep(1);
    }

    while (TRUE) {
      whatever();
    }

When I access this page, it just loads forever, as would be expected.

Here is one way to debug this:

Start by downloading the Xdebug extension

    cd
    sudo pecl install xdebug-2.2.7

If you get "phpize not found", then run:

    yum install php-devel

and try installing again.

Figure out the path of your xdebug `.so` file, like this:

    find / -name 'xdebug.so' 2>/dev/null

This will give something like this:

    /usr/lib64/php/modules/xdebug.so

Now, figure out where your php.ini file is:

    php --ini|grep Loaded

This will give you something like:

    Loaded Configuration File:         /etc/php.ini

Add these lines to the end of that file:

    zend_extension=/usr/lib64/php/modules/xdebug.so
    xdebug.profiler_enable = 1;
    xdebug.profiler_output_dir = "/tmp"

Now restart Apache:

    sudo apachectl restart

Download Webgrind in the same directory as test.php.

    git clone https://github.com/jokkedk/webgrind.git

Now visit `http://example.local/test.php`, and it will hang.

To figure out why it's hanging, on another page go to `http://example.local/webgrind`, and click "Update" periodically. A list of costly functions (in this case `whatever()` and `sleep()`) will be shown.

<img src="/assets/img/2015-09-11-debugging-a-hanging-php-script/screen_shot_2015-09-11_at_1.09.25_pm.png" />

<!-- lang: fr -->

J'ai installé un script nommé `test.php` sur une machine Vagrant avec CentOS 6.x et PHP 5.3. J'ai rendu mon script accessible à `http://example.local/test.php`, et il contient :

    <?php

    function whatever() {
      sleep(1);
    }

    while (TRUE) {
      whatever();
    }

Lorsque j'accède à cette page, elle charge indéfiniment, comme on pouvait s'y attendre.

Voici une façon de déboguer cela :

Commencez par télécharger l'extension Xdebug

    cd
    sudo pecl install xdebug-2.2.7

Si vous obtenez « phpize not found », exécutez :

    yum install php-devel

et essayez de nouveau l'installation.

Trouvez le chemin de votre fichier `.so` de xdebug, comme ceci :

    find / -name 'xdebug.so' 2>/dev/null

Cela donnera quelque chose comme ceci :

    /usr/lib64/php/modules/xdebug.so

Trouvez maintenant où est votre fichier php.ini :

    php --ini|grep Loaded

Cela vous donnera quelque chose comme :

    Loaded Configuration File:         /etc/php.ini

Ajoutez ces lignes à la fin de ce fichier :

    zend_extension=/usr/lib64/php/modules/xdebug.so
    xdebug.profiler_enable = 1;
    xdebug.profiler_output_dir = "/tmp"

Redémarrez maintenant Apache :

    sudo apachectl restart

Téléchargez Webgrind dans le même répertoire que test.php.

    git clone https://github.com/jokkedk/webgrind.git

Visitez maintenant `http://example.local/test.php`, qui figera.

Pour comprendre pourquoi, allez dans une autre page à `http://example.local/webgrind`, et cliquez périodiquement sur « Update ». Une liste de fonctions coûteuses (dans ce cas `whatever()` et `sleep()`) s'affichera.

<img src="/assets/img/2015-09-11-debugging-a-hanging-php-script/screen_shot_2015-09-11_at_1.09.25_pm.png" />
