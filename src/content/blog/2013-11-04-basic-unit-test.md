---
title: Basic Unit test
translated_title: "Test unitaire de base"
id: 37
image: patent-us1905133a
author: albert
ai:
  en: 0
  fr: "Traduction IA d'un texte non-IA"
created: 1383583055
tags:
  - snippet
permalink: /blog/basic-unit-test/
redirect_from:
  - /blog/37/
  - /node/37/
---

<!-- lang: en -->

**Edit, this blog post is deprecated, see [blog.dcycle.com/unit](/en/blog/2019-10-16/unit-testing/) instead!**

Unit tests are faster than functional tests and don't require the database.

    <?php 
    /**
     * @file
     * This file contains the testing code for this module
     */
    
    /**
     * The test case
     */
    class mymoduleTestCase extends DrupalUnitTestCase {
      /**
       * Info for this test case.
       */
      public static function getInfo() {
        return array(
          'name' => t('mymodule: basic unit test'),
          'description' => t('describe test.'),
          'group' => 'mymodule',
        );
      }
    
      public function setUp() {
        // specifically include files which contain functions to test.
        module_load_include('module', 'mymodule');
        parent::setUp();
      }
    
      /*
       * Test case for mymodule.
       */
      public function testModule() {
      }
    }

<!-- lang: fr -->

**Mise à jour : cet article est obsolète, voir plutôt [blog.dcycle.com/unit](/fr/blogue/2019-10-16/unit-testing/)!**

Les tests unitaires sont plus rapides que les tests fonctionnels et ne nécessitent pas de base de données.

    <?php 
    /**
     * @file
     * This file contains the testing code for this module
     */
    
    /**
     * The test case
     */
    class mymoduleTestCase extends DrupalUnitTestCase {
      /**
       * Info for this test case.
       */
      public static function getInfo() {
        return array(
          'name' => t('mymodule: basic unit test'),
          'description' => t('describe test.'),
          'group' => 'mymodule',
        );
      }
    
      public function setUp() {
        // specifically include files which contain functions to test.
        module_load_include('module', 'mymodule');
        parent::setUp();
      }
    
      /*
       * Test case for mymodule.
       */
      public function testModule() {
      }
    }
