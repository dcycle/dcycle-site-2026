---
title: Failing fast
translated_title: "Échouer rapidement"
id: 61
image: patent-us941726a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1400504659
tags:
  - snippet
permalink: /blog/61/failing-fast/
redirect_from:
  - /blog/61/
  - /node/61/
---

<!-- lang: en -->

Normally, all failures are logged, but tests continue. If you project contains an hour's worth of tests which are run on every commit by a continuous integration server, you might elect to fail fast: if something goes wrong, don't continue testing. To do this you might add this code to your base project's base test, it will raise an exception in case of a failure, stopping the testing process with a failure.

    protected function assert($status, $message = '', $group = 'Other', array $caller = NULL) {
      $return = parent::assert($status, $message, $group, $caller);
      if (!$return && (!$status || $status == 'fail')) {
        // fail fast
        throw new Exception('Failing fast: ' . $message);
      }
      return $return;
    }

<!-- lang: fr -->

Normalement, tous les échecs sont journalisés, mais les tests continuent. Si votre projet contient une heure de tests exécutés à chaque commit par un serveur d'intégration continue, vous pourriez choisir d'échouer rapidement : si quelque chose tourne mal, ne pas continuer les tests. Pour ce faire, vous pouvez ajouter ce code au test de base de votre projet; il lèvera une exception en cas d'échec, ce qui arrêtera le processus de test avec un échec.

    protected function assert($status, $message = '', $group = 'Other', array $caller = NULL) {
      $return = parent::assert($status, $message, $group, $caller);
      if (!$return && (!$status || $status == 'fail')) {
        // fail fast
        throw new Exception('Failing fast: ' . $message);
      }
      return $return;
    }
