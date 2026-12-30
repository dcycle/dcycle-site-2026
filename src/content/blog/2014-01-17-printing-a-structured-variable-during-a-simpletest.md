---
title: Printing a structured variable during a simpletest
translated_title: "Afficher une variable structurée pendant un simpletest"
id: 49
image: patent-us727030a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1389995179
tags:
  - snippet
permalink: /blog/49/printing-structured-variable-during-simpletest/
redirect_from:
  - /blog/49/
  - /node/49/
---

<!-- lang: en -->

When debugging a simpletest, you might need to inspect a structured variable. I find the easiest way is to print it to Simpletest's log, like this:

    $this->error('<pre>' . print_r($this->$log->getErrors(), TRUE) . '</pre>', 'User notice');

The method name is a bit misleading here: we are not printing an error, but rather logging a user notice.

<!-- lang: fr -->

Lorsque vous déboguez un simpletest, vous devrez peut-être inspecter une variable structurée. Je trouve que la façon la plus simple est de l'afficher dans le journal de Simpletest, comme ceci :

    $this->error('<pre>' . print_r($this->$log->getErrors(), TRUE) . '</pre>', 'User notice');

Le nom de la méthode est un peu trompeur ici : nous n'affichons pas une erreur, nous journalisons plutôt un avis utilisateur.
