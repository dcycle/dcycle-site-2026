---
title: Get the directory where a script resides and where it was called from
translated_title: "Obtenir le répertoire où se trouve un script et celui d'où il a été appelé"
id: 104
image: patent-us1886378a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1446948223
tags:
  - snippet
permalink: /blog/104/get-directory-where-script-resides-and-where-it-was-called/
redirect_from:
  - /blog/104/
  - /node/104/
---

<!-- lang: en -->

    SCRIPTDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd -P)"
    echo $SCRIPTDIR
    CALLDIR="$(pwd -P)"
    echo $CALLDIR

<!-- lang: fr -->

    SCRIPTDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd -P)"
    echo $SCRIPTDIR
    CALLDIR="$(pwd -P)"
    echo $CALLDIR
