---
title: Compass Sass to CSS using Docker
translated_title: "De Compass Sass à CSS avec Docker"
id: 107
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1455036703
tags:
  - blog
permalink: /blog/107/compass-sass-css-using-docker/
redirect_from:
  - /blog/107/
  - /node/107/
---

<!-- lang: en -->

*Edit 2024-03-27: due to the issue [upgrade the image to the OCI Format or Docker Image manifest v2, schema 2 #2](https://github.com/antoniohs/compass-watch-docker-container/issues/2), the technique presented in this post is no longer working; we recommend avoiding SASS and SCSS in favour of plain CSS. For more information on why, please see [SASS is dead? CSS vs SASS 2024, Eren AKTAŞ, Jan 17, 2024, Medium](https://medium.com/@erennaktas/sass-is-dead-css-vs-sass-2024-a78c65c47a4d)*

I have seen many developers on a few teams cringe when they need to make a simple CSS change and are faced with this folder structure:

    myproject
      some-folder
        another-folder
          sass
            something.scss
          css
            something.css

In my opinion `myproject/some-folder/another-folder/css/*` should not be in version control in the first place, but it often is. In my case, I know almost nothing about sass, and I surely do not want to install sass precompilers on my local development machine.

If you have access to Docker, either on your machine on a CoreOS virtual machine, I found a nifty Docker image which does a good job: [antonienko/compass-watch](https://hub.docker.com/r/antonienko/compass-watch/).

Here is how to use it:

First, make sure you have a file called `myproject/some-folder/another-folder/config.rb` which contains the following:

    css_dir = "css" # where the CSS will saved
    sass_dir = "sass" # where our .scss files are
    images_dir = "css/img" # or whatever

    # You can select your preferred output style here (can be overridden via the command line):
    output_style = :expanded # After dev :compressed

    # To disable debugging comments that display the original location of your selectors. Uncomment:
    line_comments = true

    # Obviously
    preferred_syntax = :scss

Then run this docker command every time you want to recompile your .scss file.

    docker run --rm -v $(pwd):/src antonienko/compass-watch compile /src/some-folder/another-folder --force

This will generate css based on the current scss, then destroy the Docker container.

Note that the project page for [antonienko/compass-watch](https://hub.docker.com/r/antonienko/compass-watch/) provides instructions on how to _watch_ a scss folder to continually create css. This was not working for me, and I prefer to regenerate my css every time I need it.

<!-- lang: fr -->

*Mise à jour 2024-03-27 : en raison du billet [upgrade the image to the OCI Format or Docker Image manifest v2, schema 2 #2](https://github.com/antoniohs/compass-watch-docker-container/issues/2), la technique présentée dans cet article ne fonctionne plus; nous recommandons d'éviter SASS et SCSS au profit de CSS pur. Pour savoir pourquoi, veuillez consulter [SASS is dead? CSS vs SASS 2024, Eren AKTAŞ, 17 janvier 2024, Medium](https://medium.com/@erennaktas/sass-is-dead-css-vs-sass-2024-a78c65c47a4d)*

J'ai vu de nombreux développeurs, dans quelques équipes, grincer des dents lorsqu'ils doivent faire un simple changement CSS et se retrouvent devant cette structure de dossiers :

    myproject
      some-folder
        another-folder
          sass
            something.scss
          css
            something.css

À mon avis, `myproject/some-folder/another-folder/css/*` ne devrait pas être versionné au départ, mais il l'est souvent. Dans mon cas, je ne connais presque rien à sass, et je ne veux surtout pas installer de précompilateurs sass sur ma machine de développement locale.

Si vous avez accès à Docker, sur votre machine ou sur une machine virtuelle CoreOS, j'ai trouvé une image Docker pratique qui fait du bon travail : [antonienko/compass-watch](https://hub.docker.com/r/antonienko/compass-watch/).

Voici comment l'utiliser :

D'abord, assurez-vous d'avoir un fichier nommé `myproject/some-folder/another-folder/config.rb` qui contient ceci :

    css_dir = "css" # where the CSS will saved
    sass_dir = "sass" # where our .scss files are
    images_dir = "css/img" # or whatever

    # You can select your preferred output style here (can be overridden via the command line):
    output_style = :expanded # After dev :compressed

    # To disable debugging comments that display the original location of your selectors. Uncomment:
    line_comments = true

    # Obviously
    preferred_syntax = :scss

Exécutez ensuite cette commande docker chaque fois que vous voulez recompiler votre fichier .scss.

    docker run --rm -v $(pwd):/src antonienko/compass-watch compile /src/some-folder/another-folder --force

Cela générera le css à partir du scss actuel, puis détruira le conteneur Docker.

Notez que la page du projet [antonienko/compass-watch](https://hub.docker.com/r/antonienko/compass-watch/) fournit des instructions pour _surveiller_ un dossier scss et créer continuellement le css. Cela ne fonctionnait pas pour moi, et je préfère régénérer mon css chaque fois que j'en ai besoin.
