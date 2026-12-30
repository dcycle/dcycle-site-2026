---
title: Cleaning up after a failed bash script
translated_title: "Faire le ménage après l'échec d'un script bash"
id: 108
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1455314411
tags:
  - snippet
permalink: /blog/108/cleaning-after-failed-bash-script/
redirect_from:
  - /blog/108/
  - /node/108/
---

<!-- lang: en -->

If your bash script is called test.sh, and you need to clean up temporary files regardless of the exit code, you could do something like this:

    #!/bin/bash
    # test.sh
    # pass all arguments to the main script
    ./test-main.sh "$@"
    EXITCODE=$?
    echo 'cleanup'
    if [[ $EXITCODE -eq 1 ]]; then
      echo 'about to exit with 1'
      exit 1;
    else
      echo 'about to exit with 0'
      exit 0;
    fi

And then put your logic in test-main.sh, like this:

    #!/bin/bash
    # test-main.sh
    # set -e propagates errors and terminates the script
    set -e
    # do your stuff

<!-- lang: fr -->

Si votre script bash s'appelle test.sh et que vous devez supprimer des fichiers temporaires quel que soit le code de sortie, vous pourriez faire quelque chose comme ceci :

    #!/bin/bash
    # test.sh
    # pass all arguments to the main script
    ./test-main.sh "$@"
    EXITCODE=$?
    echo 'cleanup'
    if [[ $EXITCODE -eq 1 ]]; then
      echo 'about to exit with 1'
      exit 1;
    else
      echo 'about to exit with 0'
      exit 0;
    fi

Puis mettre votre logique dans test-main.sh, comme ceci :

    #!/bin/bash
    # test-main.sh
    # set -e propagates errors and terminates the script
    set -e
    # do your stuff
