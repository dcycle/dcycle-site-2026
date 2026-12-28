---
title:  "Start unit testing your Drupal and other PHP code today"
translated_title: "Commencez dès aujourd'hui les tests unitaires de votre code Drupal et de tout autre code PHP"
date:   2019-10-16
id: 2019-10-16
tags:
  - blog
  - planet
permalink: /blog/2019-10-16/unit-testing/
redirect_from:
  - /blog/2019-10-16/
  - /blog/2019-10-03/
  - /unit/
---

<!-- lang: en -->

Unit tests are the fastest, most reliable kinds of tests: they confirm that the smallest _units_ of your code, i.e. class methods, work as expected.

Unit tests do not require a full environment with a database and external libraries; this makes unit tests extremely fast.

In this article we will look at how to take any PHP code -- a Drupal site or module, or indeed any other PHP codebase unrelated to Drupal -- and start unit testing it _today_. We'll start by setting up tests which work for any PHP code, and then we'll see how to run your tests on the Drupal testbot if you so desire.

This article accompanies a talk I gave about unit testing at Drupalcamp Ottawa on Octoboer 18, 2019, [here are the accompanying slides](https://alberto56.github.io/presentation-unit-test/#/).

Before we start testing
-----

Unit tests are useless unless they are run on every change (commit) to a codebase through continuous integration (CI). And it's excruciatingly painful to make CI work without some sort of platform-agnostic DevOps setup (we'll use a Docker-based workflow), so before we even start testing, we'll set up CI and Docker.

Docker for all things
-----

In the context of this article, we'll define DevOps as a way to embed all dependencies within our code, meaning **we want to limit the number of dependencies on our computer or CI server** to run our code. To do this, we will start by installing and starting [Docker Desktop](https://www.docker.com/products/docker-desktop).

Once you've set it up, confirm you have Docker running:

    docker -v
    # Docker version 19.03.2, build 6a30dfc

At this point, we can be assured that any code we run through Docker will run on any machine which has Docker installed. In this article we'll use mostly PHPUnit, so instead of installing and configuring PHPUnit on our computer _and_ our CI server _and_ our colleagues' computers, we can simply make sure our computer and our CI server have Docker installed, and run:

    docker run --rm phpunit/phpunit --version

The first time this is run on an environment, it should result in:

    Unable to find image 'phpunit/phpunit:latest' locally
    latest: Pulling from phpunit/phpunit
    Digest: sha256:bbbb143951f55fe93dbfed9adf130cae8623a1948f5a458e1aabbd175f7cb0b6
    Status: Downloaded newer image for phpunit/phpunit:latest
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

On subsequent runs it will result in:

    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

Installing PHPUnit can also be done through Composer. In this article we won't use Composer because

* that would require us to manage a specific version of PHP on each machine;
* Composer does not work for programming languages other than PHP (say, for example, we want to unit test Javascript or Python).

Let's get started!

Host your code on Github or Bitbucket
-----

We will avoid getting ahead of ourselves by learning and using Drupal's unit test classes (which are based on PHPUnit) and testing infrastructure (we'll do that below): we want to start by understanding how to unit test _any_ PHP code (Drupal or otherwise).

To that end, we will need to host our code (or a mirror thereof) on non-Drupal infrastructure. Github and Bitbucket both integrate with [CircleCI](http://circleci.com), a free, fast, and easy cloud continuous integration (CI) service with no vendor lock-in; we'll use CircleCI later on in this article. With understanding of general unit testing principles under your belt, you can later move on to use framework-specific (including Drupal-specific) testing environments if you deem it necessary (for example if you are a contributor to core or to contrib modules which follow Drupal's testing guidelines).

To demonstrate the principles in this article, I have taken a random Drupal 8 module which, at the time of this writing, has no unit tests, [Automatic Entity Label](https://www.drupal.org/project/auto_entitylabel). My selection is completely arbitrary, and I don't use this module myself, and I'm not advocating you use it or not use it.

So, as my first step, I have added [v. 8.x-3.0-beta1](https://www.drupal.org/project/auto_entitylabel/releases/8.x-3.0-beta1) of this module _as is_ to Github, and tagged it as "original".

[You can see the version I uploaded to Github, without tests, here](https://github.com/dcycle/unit-test-tutorial/tree/original). There are no unit tests -- yet.

Start continuous integration
-----

Because, as we mentioned above, automated testing is all but useless without continuous integration (CI) to confirm your tests are passing, the next step is to set up CI. Attaching CircleCI to Github repos is straightforward. I started by adding a test that simply confirms that we can access PHPUnit on our CI environment.

[Here is the changes I made to my code to add continuous integration](https://github.com/dcycle/unit-test-tutorial/compare/original...circle-ci). At this stage, this code only confirms that PHPUnit can be run via Docker, nothing else. If you want to follow along with your own codebase, you can add the same minor changes (in fact you are encouraged to do so). The change to the README.md document is a "Badge" which displays as green if tests pass, and red if they don't, on the project's home page. The rest is straightforward.

Once your code is set up for CI integration, create an account and log on to [CircleCI](http://circleci.com) using your Github account (Bitbucket works also), select your project from your list of projects ("Set Up Project" button), and start building it ("Start Building" button); that's it!

[Here is my very first build for my version of Auto Entity Label](https://circleci.com/gh/dcycle/unit-test-tutorial/1). It is worth unfolding the "Tests" section and looking at the test results:

    ./scripts/ci.sh
    Unable to find image 'phpunit/phpunit:latest' locally
    latest: Pulling from phpunit/phpunit
    Digest: sha256:bbbb143951f55fe93dbfed9adf130cae8623a1948f5a458e1aabbd175f7cb0b6
    Status: Downloaded newer image for phpunit/phpunit:latest
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

You'll notice that you have output very similar to what you have on your own computer. That's the magic of Docker: build once, run anywhere. Without it, Continuous Integration is like pulling teeth.

Setting up PHPUnit to actually run tests
-----

Before we can test anything, PHPUnit needs to know where the tests reside, which tests to run, and how to autoload classes based on their namespace. Different frameworks, including Drupal, have recommendations on all this, but to get a good idea of how PHPUnit works, let's start from scratch by creating four new files in our project (keep them empty for now):

* ./phpunit.xml, at the root of our project, will define where are tests are located, and where our autoloader is located.
* ./phpunit-autoload.php, at the root of our project, is our autoloader; it tells PHPUnit that, for example, the namespace `Drupal\auto_entitylabel\AutoEntityLabelManager` corresponds to the file `src/AutoEntityLabelManager`.
* ./phpunit-bootstrap.php, we'll leave empty for now, and look at it later on.
* ./tests/AutoEntityLabelManagerTest.php, which will contain a test for the AutoEntityLabelManager class.

### phpunit.xml

In this file, we'll tell PHPUnit where to find our tests, and where the autoloader is. Different developers have their own preferences for what to put here, and Drupal has specific recommendations, but for now we'll just use a simple file declaring that our tests are in ./tests (although they could be anywhere), and that the file `phpunit-autoload.php` (you could name it anything) should be loaded before each test is run:

    <?xml version="1.0" encoding="UTF-8"?>
    <phpunit bootstrap="phpunit-autoload.php">
      <testsuites>
        <testsuite name="myproject">
          <directory>./tests</directory>
        </testsuite>
      </testsuites>
    </phpunit>

### phpunit-autoload.php

In this file, we'll tell PHPUnit how to find files based on namespaces. Different projects do this differently. For example, Drupal 7 has a custom Drupal-only way of autoloading classes; Drupal 8 uses the PSR-4 standard. In our example, we're telling PHPUnit that any code which uses the class `Drupal\auto_entitylabel\Something` will load the corresponding file `./src/Something.php`:

    <?php

    /**
     * @file
     * PHPUnit class autoloader.
     *
     * PHPUnit knows nothing about Drupal, so provide PHPUnit with the bare
     * minimum it needs to know in order to find classes by namespace.
     *
     * Used by the PHPUnit test runner and referenced in ./phpunit.xml.
     */

    spl_autoload_register(function ($class) {
      if (substr($class, 0, strlen('Drupal\\auto_entitylabel\\')) == 'Drupal\\auto_entitylabel\\') {
        $class2 = str_replace('Drupal\\auto_entitylabel\\', '', $class);
        $path = 'src/' . str_replace('\\', '/', $class2) . '.php';
        require_once $path;
      }
    });

### phpunit-bootstrap.php

(We'll leave that one empty for now, but later on we'll use it to put dummy versions of classes that Drupal code expects to find.)

### tests/AutoEntityLabelManagerTest.php

Here is our first test. Let's start with a very simple unit test: once which tests a pure function with no externalities.

Let's take AutoEntityLabelManager::auto_entitylabel_entity_label_visible().

[Here it is context](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L359-L366), and here is the actual code we want to test:

    public static function auto_entitylabel_entity_label_visible($entity_type) {
      // @codingStandardsIgnoreEnd
      $hidden = [
        'profile2' => TRUE,
      ];
      return empty($hidden[$entity_type]);
    }

This is actual code which exists in the Auto Entity Label project; I have never tried this function in a running Drupal instance, I'm not even sure why it's there, _but I can still test it_. I assume that if I call `AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever')`, I should get `TRUE` as a response. This is what I will test for in `./tests/AutoEntityLabelManagerTest.php`:

    <?php

    namespace Drupal\auto_entitylabel\Tests;

    use Drupal\auto_entitylabel\AutoEntityLabelManager;
    use PHPUnit\Framework\TestCase;

    /**
     * Test AutoEntityLabelManager.
     *
     * @group myproject
     */
    class AutoEntityLabelManagerTest extends TestCase {

      /**
       * Test for auto_entitylabel_entity_label_visible().
       *
       * @cover ::auto_entitylabel_entity_label_visible
       */
      public function testAuto_entitylabel_entity_label_visible() {
        $this->assertTrue(AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever') === TRUE, 'Label "whatever" is visible.');
      }

    }

For test methods to be called by PHPUnit, they need to start with a lowercase `test`.

(If you have looked at other Drupal unit testing tutorials, you might have noticed that Drupal unit tests are based not on `PHPUnit\Framework\TestCase` but on `Drupal\Tests\UnitTestCase`. The latter provides some useful, but not critical, helper code. In our case, using PHPUnit directly without Drupal means we don't depend on Drupal to run our code; and we can better understand the intricacies of PHPUnit.)

### scripts/ci.sh

Finally we'll need to tweak ./scripts/ci.sh a bit:

    docker run --rm -v "$(pwd)":/app phpunit/phpunit \
      --group myproject

Adding `-v "$(pwd)":/app` shares our code on our host computer or server with a directory called `/app` on the PHPUnit Docker container, so PHPUnit actually has access to our code. `--group myproject` runs all tests in the "myproject" group (recall that in `tests/AutoEntityLabelManagerTest.php`, we have added `@group myproject` to the class comment).

[Here are the changes we made to our code](https://github.com/dcycle/unit-test-tutorial/compare/circle-ci...first-problem).

Running our first test... and running into our first problem
-----

With all those changes in place, if you run `./scripts/ci.sh`, you should have this output:

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

...and this Fatal error...

    PHP Fatal error:  Trait 'Drupal\Core\StringTranslation\StringTranslationTrait' not found in /app/src/AutoEntityLabelManager.php on line 16
    ...

So what's happening here? It turns out `AutoEntityLabelManager` [uses something called `StringTranslationTrait`](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L16). A PHP trait is a code sharing pattern. It's a fascinating topic and super useful to write testable code (we'll get to it later); but right now we don't need it and don't really care about it, it's just getting in the way of our test. We somehow need to tell PHPUnit that [Drupal\Core\StringTranslation\StringTranslationTrait](https://github.com/dcycle/unit-test-tutorial/blob/first-problem/src/AutoEntityLabelManager.php#L5) needs to exist, _but we don't really care -- right now -- what it does_.

That's where our `phpunit-bootstrap.php` file comes in. In it, we can define `Drupal\Core\StringTranslation\StringTranslationTrait` so that PHP will not complain that it does not exit.

In phpunit-autoload.php, require phpunit-bootsrap.php:

    require_once 'phpunit-bootstrap.php';

And in phpunit-bootsrap.php, define a dummy version of Drupal\Core\StringTranslation\StringTranslationTrait:

    <?php

    /**
     * @file
     *
     * PHPUnit knows nothing about Drupal. Declare required classes here.
     */

    namespace Drupal\Core\StringTranslation {
      trait StringTranslationTrait {}
    }

[Here is the diff in our repo](https://github.com/dcycle/unit-test-tutorial/compare/first-problem...first-running-test).

Running our first passing test!
-----

This is a big day for you, it's _the day of your first passing test_:

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

    .                                                                   1 / 1 (100%)

    Time: 124 ms, Memory: 4.00MB

    OK (1 test, 1 assertion)

Because of the magic of Docker, the same output can be found on [our CI infrastructure's equivalent passing test](https://circleci.com/gh/dcycle/unit-test-tutorial/3) (by unfolding the "Tests" section) once we push our code to Github.

Introducing test _providers_
-----

OK, we're getting into the jargon of PHPUnit now. To introduce the concept of test providers, consider this: almost every time we run a test, we'd like to bombard our _unit_ (our PHP method) with a variety of inputs and expected outputs, and confirm our unit always works as expected.

The basic testing code is always the same, but the inputs and expected outputs change.

Consider our existing test:

    /**
     * Test for auto_entitylabel_entity_label_visible().
     *
     * @cover ::auto_entitylabel_entity_label_visible
     */
    public function testAuto_entitylabel_entity_label_visible() {
      $this->assertTrue(AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever') === TRUE, 'Label "whatever" is visible.');
    }

Maybe calling our method with "whatever" should yield TRUE, but we might also want to test other inputs to make sure we cover every possible usecase for the method. In our case, looking at [the method](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L359-L366), we can reasonably surmise that calling it with "profile2" should yield FALSE. Again, I'm not sure why this is; in the context of this tutorial, all I want to do is to make sure the method works as expected.

So the answer here is to serarate the testing code from the inputs and expected outputs. That's where the _provider_ comes in. We will add arguments to the test code, and define a separate function which calls our test code with different arguments. The end results looks like this (I also like to print_r() the expected and actual output in case they differ, but this is not required):

    /**
     * Test for auto_entitylabel_entity_label_visible().
     *
     * @param string $message
     *   The test message.
     * @param string $input
     *   Input string.
     * @param bool $expected
     *   Expected output.
     *
     * @cover ::auto_entitylabel_entity_label_visible
     * @dataProvider providerAuto_entitylabel_entity_label_visible
     */
    public function testAuto_entitylabel_entity_label_visible(string $message, string $input, bool $expected) {
      $output = AutoEntityLabelManager::auto_entitylabel_entity_label_visible($input);

      if ($output != $expected) {
        print_r([
          'output' => $output,
          'expected' => $expected,
        ]);
      }

      $this->assertTrue($output === $expected, $message);
    }

    /**
     * Provider for testAuto_entitylabel_entity_label_visible().
     */
    public function providerAuto_entitylabel_entity_label_visible() {
      return [
        [
          'message' => 'Label "whatever" is visible',
          'input' => 'whatever',
          'expected' => TRUE,
        ],
        [
          'message' => 'Label "profile2" is invisible',
          'input' => 'profile2',
          'expected' => FALSE,
        ],
        [
          'message' => 'Empty label is visible',
          'input' => '',
          'expected' => TRUE,
        ],
      ];
    }

[Here is the diff in GitHub](https://github.com/dcycle/unit-test-tutorial/compare/first-running-test...provider).

At this point, we have one test method being called with three different sets of data, so the same test method is being run three times; running the test now shows three dots:

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

    ...                                                                 3 / 3 (100%)

    Time: 232 ms, Memory: 4.00MB

    OK (3 tests, 3 assertions)

Breaking down monster functions
-----

It must be human nature, but over time, during development, functions tend to get longer and longer, and more and more complex. Functions longer than a few lines tend to be hard to test, because of the sheer number of possible execution paths, especially if there are several levels of control statements.

Let's take, as an example, [auto_entitylabel_prepare_entityform()](https://github.com/dcycle/unit-test-tutorial/blob/provider/auto_entitylabel.module#L69-L114). With its multiple switch and if statements, it has a [cyclomatic complexity](https://pdepend.org/documentation/software-metrics/cyclomatic-complexity.html) of 7, the highest in this codebase, according to the static analysis tool [Pdepend](https://pdepend.org/). If you're curious about finding your cyclomatic complexity, you can use the magic of Docker, run the following, and take a look at `./php_code_quality/pdepend_output.xml`:

    mkdir -p php_code_quality && docker run -it --rm -v "$PWD":/app -w /app adamculp/php-code-quality:latest php /usr/local/lib/php-code-quality/vendor/bin/pdepend --suffix='php,module' --summary-xml='./php_code_quality/pdepend_output.xml' .

See [adamculp/php-code-quality](https://hub.docker.com/r/adamculp/php-code-quality) for more details. But I digress...

Testing this completely would require close to 2 to the power 7 test providers, so the easiest is to break it down into smaller functions with a lower cyclomatic complexity (that is, fewer control statements). We'll get to that in a minute, but first...

Procedural code is not testable, use class methods
-----

For all but pure functions, procedural code like our `auto_entitylabel_prepare_entityform()`, as well as private and static methods, are untestable with mock objects (which we'll get those later). Therefore, any code you'd like to test should exist within a class. For our purposes, we'll put `auto_entitylabel_prepare_entityform()` within a [Singleton](https://en.wikipedia.org/wiki/Singleton_pattern) class, [like this](https://github.com/dcycle/unit-test-tutorial/compare/provider...procedural-to-class), and name it `prepareEntityForm()`. (You don't need to use a Singleton; you can use a Drupal service or whatever you want, as long as everything you want to test is a non-static class method.)

Our second test
-----

So we put our procedural code in a class. But the problem remains: it's too complex to fully cover with unit tests, so as a next step I recommend surgically removing only those parts of the method we want to test, and putting them in a separate method. Let's focus on [these lines of code](https://github.com/dcycle/unit-test-tutorial/blob/procedural-to-class/src/AutoEntityLabelSingleton.php#L52-L54), which can lead to [this change in our code](https://github.com/dcycle/unit-test-tutorial/compare/procedural-to-class...split-monster).

Object and method mocking, and stubs
-----

Let's consider a scenario where we want to add some tests to [EntityLabelNotNullConstraintValidator::validate()](https://github.com/dcycle/unit-test-tutorial/blob/split-monster/src/Plugin/Validation/EntityLabelNotNullConstraintValidator.php#L46-L61).

Let's start by splitting the validate method into smaller parts, [like this](https://github.com/dcycle/unit-test-tutorial/compare/split-monster...split-validate-method). We will now focus on testing a more manageable method with a lower cyclomatic complexity:

    /**
     * Manage typed data if it is valid.
     *
     * @return bool
     *   FALSE if the parent class validation should be called.
     */
    public function manageTypedData() : bool {
      $typed_data = $this->getTypedData();
      if ($typed_data instanceof FieldItemList && $typed_data->isEmpty()) {
        return $this->manageValidTypedData($typed_data);
      }
      return FALSE;
    }

Recall that in unit testing, **we are only testing single units of code**. In this case, the unit of code we are testing is manageTypedData(), above.

In order to test `manageTypedData() **and nothing else**, conceptually, **we need to assume that getTypedData() and manageValidTypedData() are doing their jobs, we will not call them, but replace them with stub methods within a mock object.**

We want to avoid calling getTypedData() and manageValidTypedData() because that would interfere with our testing of manageTypedData() -- we need to _mock_ getTypedData() and manageValidTypedData().

When we test `manageTypedData()` in this way, we need to replace the real `getTypedData()` and `manageValidTypedData()` with mock methods and make them return whatever we want.

PHPUnit achieves this by making a copy of our `EntityLabelNotNullConstraintValidator` class, where `getTypedData()` and `manageValidTypedData()` are replaced with our own methods which return what we want. So in the context of our test, we do not instantiate `EntityLabelNotNullConstraintValidator`, but rather, a mock version of that class in which we replace certain methods. Here is how to instantiate that class:

    $object = $this->getMockBuilder(EntityLabelNotNullConstraintValidator::class)
      ->setMethods([
        'getTypedData',
        'manageValidTypedData',
      ])
      ->disableOriginalConstructor()
      ->getMock();
    // We don't care how getTypedData() figures out what to return to
    // manageTypedData, but we do want to see how our function will react
    // to a variety of possibilities.
    $object->method('getTypedData')
      ->willReturn($input);
    // We will assume manageValidTypedData() is doing its job; that's not
    // what were are testing here. For our test, it will always return TRUE.
    $object->method('manageValidTypedData')
      ->willReturn(TRUE);

In the above example, our new object behaves exactly as `EntityLabelNotNullConstraintValidator`, except that `getTypedData()` returns $input (which we'll define in a _provider_); and `manageValidTypedData()` always returns TRUE.

Keep in mind that private methods cannot be mocked, so for that reason I generally avoid using them; use protected methods instead.

[Here is our initial test for this](https://github.com/dcycle/unit-test-tutorial/compare/split-validate-method...manageTypedData-test1).

Our provider, at this point, only makes sure that if `getTypedData()` returns a `new \stdClass()` **which is not an `instanceof` FieldItemList**, then the method we're testing will return FALSE.

[Here is how we could extend our provider](https://github.com/dcycle/unit-test-tutorial/compare/manageTypedData-test1...anon-class) to make sure our method reacts correctly if `getTypedData()` returns a **FieldItemList** whose `isEmpty()` method returns TRUE, and FALSE.

Testing protecting methods
-----

Let's say we want to (partially) test the protected [AutoEntityLabelManager::getConfig()](https://github.com/dcycle/unit-test-tutorial/blob/anon-class/src/AutoEntityLabelManager.php#L281-L295), we need to introduce a new trick.

[Start by taking a look at our test code which fails](https://github.com/dcycle/unit-test-tutorial/compare/anon-class...fail-protected). If you try to run this, you will get:

    There was 1 error:

    1) Drupal\auto_entitylabel\Tests\AutoEntityLabelManagerTest::testGetConfig
    Error: Cannot access protected property Mock_AutoEntityLabelManager_0f5704cf::$config

So we want to test a protected method (`getConfig()`), and, in order to test it, we need to modify a protected property (`$config`). These two will result in "Cannot access"-type failures.

The solution is to use a trick known as class reflection; it's a bit opaque, but it does allow us to access protected properties and methods.

[Take a look at some changes which result in a working version of our test](https://github.com/dcycle/unit-test-tutorial/compare/fail-protected...reflection).

Copy-pasting is perhaps your best fiend here, because this concept kind of plays with your mind. But basically, a ReflectionClass allows us to retrieve properties and methods _as objects_, then set their visibility using methods of those objects, then set their values or call them using their own methods... As I said, copy-pasting is good, sometimes.

A note about testing abstract classes
-----

There are no abstract classes in Auto Entity Label, but if you want to test an abstract class, here is how to create a mock object:

    $object = $this->getMockBuilder(MyAbstractClass::class)
      ->setMethods(NULL)
      ->disableOriginalConstructor()
      ->getMockForAbstractClass();

Using traits
-----

Consider the following scenario: a bunch of your code uses the legacy `drupal_set_message()` method. You might have something like:

    class a extends some_class {
      public function a() {
        ...
        drupal_set_message('hello');
        ...
      }
    }

    class b extends some_other_class {
      public function b() {
        ...
        drupal_set_message('world');
        ...
      }
    }

Your tests will complain if you try to call, or mock `drupal_set_message()` when unit-testing `a::a()` or `b::b()``, because `drupal_set_message()` is procedural and you can't do much with it (thankfully there is fewer and fewer procedural code in Drupal modules, but you'll still find a lot of it).

So in order to make `drupal_set_message()` mockable, you might want to something like:

    class a extends some_class {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
      public function a() {
        ...
        $this->drupalSetMessage('hello');
        ...
      }
    }

    class b extends some_other_class {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
      public function b() {
        ...
        $this->drupalSetMessage('world');
        ...
      }
    }

Now, however, we're in code duplication territory, which is not cool (well, not much of what we're doing is cool, not in the traditional sense anyway). We can't define a base class which has `drupalSetMessage()` as a method because PHP doesn't (and probably shouldn't) support multiple inheritance. That's where traits come in, it's a technique for code reuse which is exactly adapted to this situation:

    trait commonMethodsTrait {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
    }

    class a extends some_class {
      use commonMethodsTrait;

      public function a() {
        ...
        $this->drupalSetMessage('hello');
        ...
      }
    }

    class b extends some_other_class {
      use commonMethodsTrait;

      public function b() {
        ...
        $this->drupalSetMessage('world');
        ...
      }
    }

Drupal uses this a lot: the `t()` method is peppered in most of core and contrib; earlier in this article we ran into [StringTranslationTrait](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21StringTranslation%21StringTranslationTrait.php/trait/StringTranslationTrait/8.2.x); that allows developers to use `$this->t()` instead of the legacy `t()`, therefore making it mockable when testing methods which use it. The great thing about this approach is that we do not even need Drupal's `StringTranslationTrait` when running our tests, we can mock t() even if a [dummy version of `StringTranslationTrait`](https://github.com/dcycle/unit-test-tutorial/blob/reflection/phpunit-bootstrap.php#L10) is used.

[Check out this test for an example](https://github.com/dcycle/unit-test-tutorial/compare/reflection...test-t).

What about Javascript, Python and other languages?
-----

PHP has PHPUnit; other languages also have their test suites, and they, too, can run within Docker. Javascript has [AVA](https://github.com/avajs/ava); [Python has unittest](https://docs.python.org/2/library/unittest.html).

All unit test frameworks support mocking.

Let's look a bit more closely at [AVA](https://github.com/avajs/ava), but we do not want to install and maintain it on all our developers' machines, and on our CI server, so we'll use a [Dockerized version of AVA](https://github.com/dcycle/docker-ava). We can download that project and, specifically, run tests against  [example 3](https://github.com/dcycle/docker-ava/tree/master/example03):

    git clone git@github.com:dcycle/docker-ava.git
    docker run -v $(pwd)/example03/test:/app/code \
      -v $(pwd)/example03/code:/mycode dcycle/ava

The result here, again due to the magic of Docker, should be:

    1 passed

So what's going on here? We have [some sample Javascript](https://github.com/dcycle/docker-ava/blob/master/example03/code/dangerlevel.js) code which has a function we'd like to test:

    module.exports = {
      dangerlevel: function(){
        return this.tsunamidangerlevel() * 4 + this.volcanodangerlevel() * 10;
      },

      tsunamidangerlevel: function(num){
        // Call some external API.
        return this_will_fail_during_testing();
        // During tests, we want to ignore this function.
      },

      volcanodangerlevel: function(num){
        // Call some external API.
        return this_will_fail_during_testing();
        // During tests, we want to ignore this function.
      }
    }

In this specific case we'd like to mock `tsunamidangerlevel()` and `volcanodangerlevel()` during unit testing: we don't care that `this_will_fail_during_testing()` is unknown to our test code. Our test [could look something like this](https://github.com/dcycle/docker-ava/blob/master/example03/test/test.js):

    import test from 'ava'
    import sinon from 'sinon'

    var my = require('/mycode/dangerlevel.js');

    test('Danger level is correct', t => {
      sinon.stub(my, 'tsunamidangerlevel').returns(1);
      sinon.stub(my, 'volcanodangerlevel').returns(2);

      t.true(my.dangerlevel() == 24);
    })

What we're saying here is that if `tsunamidangerlevel()` returns 1 and `volcanodangerlevel()` returns 2, then `dangerlevel()` should return 24.

The Drupal testbot
-----

**Edit (December 10, 2019): [until this issue is fixed](https://github.com/dcycle/drupal-tester/issues/2) I recommend using the CircleCI technique and not testing on the Drupal infrastructure.**

Drupal has its own Continuous Integration infrastructure, or testbot. It's a bit more involving to reproduce its results locally; still, you might want to use if you are developing a Drupal module; and indeed you'll have to use if it you are submitting patches to core.

In fact, it is possible to tweak our code a bit to allow it to run on the Drupal testbot _and_ CircleCI.

[Here are some changes to our code which allow exactly that](https://github.com/dcycle/unit-test-tutorial/compare/test-t...drupaltestbot). Let's go over the changes required:

* Tests need to be in `./tests/src/Unit`;
* The @group name should be unique to your project (you can use your project's machine name);
* The tests should have the namespace `Drupal\Tests\my_project_machine_name\Unit` or `Drupal\Tests\my_project_machine_name\Unit\Sub\Folder` (for example `Drupal\Tests\my_project_machine_name\Unit\Plugin\Validation`);
* The unit tests have access to Drupal code. This is actually quite annoying, for example, we can [no longer just create an anonymous class for FieldItemList](https://github.com/dcycle/unit-test-tutorial/compare/test-t...drupaltestbot#diff-5a0a42c64de5d295f959f87167210018R62-L87) but rather, we need to create a mock object using `disableOriginalConstructor()`; this is because, the unit test code being aware of Drupal, it knows that FieldItemList requires parameters to its constructor; and therefore it complains when we don't have any (in the case of an anonymous object).

To make sure this works, I created a project (it has to be a full project, as far as I can tell, can't be a sandbox project, or at least I didn't figure out to do this with a sandbox project) at [Unit Test Tutorial](https://www.drupal.org/project/unit_test_tutorial). I then activated automated testing under the [Automated testing tab](https://www.drupal.org/node/3088433/qa).

The results can be seen on [the Drupal testbot](https://dispatcher.drupalci.org/job/drupal_contrib/60976/console). Look for these lines specifically:

    20:32:38 Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelSingletonT   2 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelManagerTes   4 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\Plugin\Validation\EntityL   1 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\Form\AutoEntityLabelFormT   1 passes

My main annoyance with using the Drupal testbot is that it's hard to test locally; you need to have access to a Drupal instance with PHPUnit installed as a dev dependency, and a database. To remedy this, the [Drupal Tester](http://github.com/dcycle/drupal-tester/blob/master/README.md) Docker project can be used to run Drupal-like tests locally, here is how:

    git clone https://github.com/dcycle/drupal-tester.git
    cd drupal-tester/
    mkdir -p modules
    cd modules
    git clone --branch 8.x-1.x https://git.drupalcode.org/project/unit_test_tutorial.git
    cd ..
    ./scripts/test.sh "--verbose --suppress-deprecations unit_test_tutorial"
    docker-compose down -v

This will give you more or less the same results as the Drupal testbot:

    Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelManagerTes   4 passes
    Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelSingletonT   2 passes
    Drupal\Tests\auto_entitylabel\Unit\Form\AutoEntityLabelFormT   1 passes
    Drupal\Tests\auto_entitylabel\Unit\Plugin\Validation\EntityL   1 passes

In conclusion
-----

Our promise, from the title of this article, is "Start unit testing your PHP code today". Hopefully the tricks herein will allow you to do just that. My advice to you, dear testers, is to **start by using Docker locally**, **then to make sure you have Continuous Integration set up (on Drupal testbot or CircleCI, or, as in our example, both)**, and **_only then_ start testing**.

Happy coding!

<!-- lang: fr -->

Les tests unitaires sont les tests les plus rapides et les plus fiables : ils confirment que les plus petites _unités_ de votre code, c'est-à-dire les méthodes de classe, fonctionnent comme prévu.

Les tests unitaires n'exigent pas un environnement complet avec une base de données et des bibliothèques externes, ce qui les rend extrêmement rapides.

Dans cet article, nous verrons comment prendre n'importe quel code PHP -- un site ou un module Drupal, ou tout autre code PHP sans rapport avec Drupal -- et commencer _aujourd'hui_ à en faire des tests unitaires. Nous commencerons par mettre en place des tests qui fonctionnent pour tout code PHP, puis nous verrons comment exécuter vos tests sur le testbot de Drupal si vous le désirez.

Cet article accompagne une présentation que j'ai donnée sur les tests unitaires au Drupalcamp Ottawa le 18 octobre 2019; [voici les diapositives](https://alberto56.github.io/presentation-unit-test/#/).

Avant de commencer à tester
-----

Les tests unitaires sont inutiles s'ils ne sont pas exécutés à chaque changement (commit) du code au moyen de l'intégration continue (CI). Et il est atrocement pénible de faire fonctionner la CI sans une configuration DevOps indépendante de la plateforme (nous utiliserons un flux de travail basé sur Docker); avant même de commencer à tester, nous mettrons donc en place la CI et Docker.

Docker pour tout
-----

Dans le contexte de cet article, nous définirons DevOps comme une façon d'intégrer toutes les dépendances dans notre code, c'est-à-dire que **nous voulons limiter le nombre de dépendances sur notre ordinateur ou notre serveur de CI** pour exécuter notre code. Pour ce faire, nous commencerons par installer et démarrer [Docker Desktop](https://www.docker.com/products/docker-desktop).

Une fois l'installation faite, confirmez que Docker fonctionne :

    docker -v
    # Docker version 19.03.2, build 6a30dfc

À ce stade, nous avons l'assurance que tout code que nous exécutons avec Docker fonctionnera sur toute machine où Docker est installé. Dans cet article, nous utiliserons surtout PHPUnit; donc, au lieu d'installer et de configurer PHPUnit sur notre ordinateur _et_ notre serveur de CI _et_ les ordinateurs de nos collègues, nous pouvons simplement nous assurer que Docker est installé sur notre ordinateur et notre serveur de CI, et exécuter :

    docker run --rm phpunit/phpunit --version

La première fois que cette commande est exécutée dans un environnement, elle devrait donner :

    Unable to find image 'phpunit/phpunit:latest' locally
    latest: Pulling from phpunit/phpunit
    Digest: sha256:bbbb143951f55fe93dbfed9adf130cae8623a1948f5a458e1aabbd175f7cb0b6
    Status: Downloaded newer image for phpunit/phpunit:latest
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

Les fois suivantes, elle donnera :

    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

PHPUnit peut aussi être installé avec Composer. Dans cet article, nous n'utiliserons pas Composer parce que

* cela nous obligerait à gérer une version précise de PHP sur chaque machine;
* Composer ne fonctionne pas pour des langages de programmation autres que PHP (si, par exemple, nous voulons faire des tests unitaires en Javascript ou en Python).

Commençons!

Héberger votre code sur Github ou Bitbucket
-----

Nous éviterons de brûler les étapes en apprenant et en utilisant les classes de tests unitaires de Drupal (basées sur PHPUnit) et son infrastructure de test (nous le ferons plus bas) : nous voulons d'abord comprendre comment faire des tests unitaires de _n'importe quel_ code PHP (Drupal ou autre).

À cette fin, nous devrons héberger notre code (ou un miroir de celui-ci) sur une infrastructure autre que celle de Drupal. Github et Bitbucket s'intègrent tous deux à [CircleCI](http://circleci.com), un service infonuagique d'intégration continue (CI) gratuit, rapide et facile, sans dépendance envers un fournisseur; nous utiliserons CircleCI plus loin dans cet article. Une fois que vous comprendrez les principes généraux des tests unitaires, vous pourrez passer à des environnements de test propres à un cadre (y compris Drupal) si vous le jugez nécessaire (par exemple si vous contribuez au cœur ou à des modules contrib qui suivent les directives de test de Drupal).

Pour démontrer les principes de cet article, j'ai pris au hasard un module Drupal 8 qui, au moment d'écrire ces lignes, n'a aucun test unitaire, [Automatic Entity Label](https://www.drupal.org/project/auto_entitylabel). Mon choix est complètement arbitraire; je n'utilise pas ce module moi-même, et je ne recommande ni de l'utiliser ni de ne pas l'utiliser.

Donc, comme première étape, j'ai ajouté la [v. 8.x-3.0-beta1](https://www.drupal.org/project/auto_entitylabel/releases/8.x-3.0-beta1) de ce module _telle quelle_ à Github, avec l'étiquette « original ».

[Vous pouvez voir ici la version que j'ai téléversée sur Github, sans tests](https://github.com/dcycle/unit-test-tutorial/tree/original). Il n'y a pas de tests unitaires -- pas encore.

Commencer l'intégration continue
-----

Comme les tests automatisés sont à peu près inutiles sans intégration continue (CI) pour confirmer qu'ils réussissent, comme nous l'avons mentionné plus haut, la prochaine étape est de mettre en place la CI. Il est simple d'associer CircleCI à des dépôts Github. J'ai commencé par ajouter un test qui confirme simplement que nous avons accès à PHPUnit dans notre environnement de CI.

[Voici les changements que j'ai faits à mon code pour ajouter l'intégration continue](https://github.com/dcycle/unit-test-tutorial/compare/original...circle-ci). À ce stade, ce code confirme seulement que PHPUnit peut être exécuté avec Docker, rien d'autre. Si vous voulez suivre avec votre propre code, vous pouvez ajouter les mêmes changements mineurs (en fait, je vous y encourage). Le changement au document README.md est un « badge » qui s'affiche en vert si les tests réussissent, et en rouge sinon, sur la page d'accueil du projet. Le reste est simple.

Une fois votre code configuré pour l'intégration à la CI, créez un compte et connectez-vous à [CircleCI](http://circleci.com) avec votre compte Github (Bitbucket fonctionne aussi), sélectionnez votre projet dans la liste de vos projets (bouton « Set Up Project »), et commencez à le construire (bouton « Start Building »); c'est tout!

[Voici ma toute première construction pour ma version d'Auto Entity Label](https://circleci.com/gh/dcycle/unit-test-tutorial/1). Il vaut la peine de déplier la section « Tests » et de regarder les résultats :

    ./scripts/ci.sh
    Unable to find image 'phpunit/phpunit:latest' locally
    latest: Pulling from phpunit/phpunit
    Digest: sha256:bbbb143951f55fe93dbfed9adf130cae8623a1948f5a458e1aabbd175f7cb0b6
    Status: Downloaded newer image for phpunit/phpunit:latest
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

Vous remarquerez que le résultat est très semblable à celui que vous avez sur votre propre ordinateur. C'est la magie de Docker : construire une fois, exécuter partout. Sans lui, l'intégration continue est une vraie torture.

Configurer PHPUnit pour réellement exécuter des tests
-----

Avant de pouvoir tester quoi que ce soit, PHPUnit doit savoir où se trouvent les tests, quels tests exécuter, et comment charger automatiquement les classes en fonction de leur espace de noms. Différents cadres, dont Drupal, ont des recommandations sur tout cela, mais pour bien comprendre comment PHPUnit fonctionne, partons de zéro en créant quatre nouveaux fichiers dans notre projet (laissez-les vides pour l'instant) :

* ./phpunit.xml, à la racine de notre projet, définira où se trouvent nos tests et notre chargeur automatique (autoloader).
* ./phpunit-autoload.php, à la racine de notre projet, est notre chargeur automatique; il dit à PHPUnit que, par exemple, l'espace de noms `Drupal\auto_entitylabel\AutoEntityLabelManager` correspond au fichier `src/AutoEntityLabelManager`.
* ./phpunit-bootstrap.php, que nous laisserons vide pour l'instant, et que nous verrons plus tard.
* ./tests/AutoEntityLabelManagerTest.php, qui contiendra un test pour la classe AutoEntityLabelManager.

### phpunit.xml

Dans ce fichier, nous dirons à PHPUnit où trouver nos tests et le chargeur automatique. Chaque développeur a ses préférences quant au contenu de ce fichier, et Drupal a des recommandations précises, mais pour l'instant nous utiliserons un fichier simple qui déclare que nos tests sont dans ./tests (ils pourraient être n'importe où), et que le fichier `phpunit-autoload.php` (vous pourriez lui donner n'importe quel nom) devrait être chargé avant l'exécution de chaque test :

    <?xml version="1.0" encoding="UTF-8"?>
    <phpunit bootstrap="phpunit-autoload.php">
      <testsuites>
        <testsuite name="myproject">
          <directory>./tests</directory>
        </testsuite>
      </testsuites>
    </phpunit>

### phpunit-autoload.php

Dans ce fichier, nous dirons à PHPUnit comment trouver des fichiers en fonction des espaces de noms. Différents projets le font différemment. Par exemple, Drupal 7 a sa propre façon de charger automatiquement les classes; Drupal 8 utilise la norme PSR-4. Dans notre exemple, nous disons à PHPUnit que tout code qui utilise la classe `Drupal\auto_entitylabel\Something` chargera le fichier correspondant `./src/Something.php` :

    <?php

    /**
     * @file
     * PHPUnit class autoloader.
     *
     * PHPUnit knows nothing about Drupal, so provide PHPUnit with the bare
     * minimum it needs to know in order to find classes by namespace.
     *
     * Used by the PHPUnit test runner and referenced in ./phpunit.xml.
     */

    spl_autoload_register(function ($class) {
      if (substr($class, 0, strlen('Drupal\\auto_entitylabel\\')) == 'Drupal\\auto_entitylabel\\') {
        $class2 = str_replace('Drupal\\auto_entitylabel\\', '', $class);
        $path = 'src/' . str_replace('\\', '/', $class2) . '.php';
        require_once $path;
      }
    });

### phpunit-bootstrap.php

(Nous laisserons celui-ci vide pour l'instant, mais nous l'utiliserons plus tard pour y mettre des versions factices de classes que le code Drupal s'attend à trouver.)

### tests/AutoEntityLabelManagerTest.php

Voici notre premier test. Commençons par un test unitaire très simple, qui teste une fonction pure sans aucun effet externe.

Prenons AutoEntityLabelManager::auto_entitylabel_entity_label_visible().

[La voici dans son contexte](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L359-L366), et voici le code que nous voulons tester :

    public static function auto_entitylabel_entity_label_visible($entity_type) {
      // @codingStandardsIgnoreEnd
      $hidden = [
        'profile2' => TRUE,
      ];
      return empty($hidden[$entity_type]);
    }

C'est du vrai code qui existe dans le projet Auto Entity Label; je n'ai jamais essayé cette fonction dans une instance Drupal en marche, je ne sais même pas trop pourquoi elle est là, _mais je peux quand même la tester_. Je suppose que si j'appelle `AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever')`, je devrais obtenir `TRUE` en réponse. C'est ce que je testerai dans `./tests/AutoEntityLabelManagerTest.php` :

    <?php

    namespace Drupal\auto_entitylabel\Tests;

    use Drupal\auto_entitylabel\AutoEntityLabelManager;
    use PHPUnit\Framework\TestCase;

    /**
     * Test AutoEntityLabelManager.
     *
     * @group myproject
     */
    class AutoEntityLabelManagerTest extends TestCase {

      /**
       * Test for auto_entitylabel_entity_label_visible().
       *
       * @cover ::auto_entitylabel_entity_label_visible
       */
      public function testAuto_entitylabel_entity_label_visible() {
        $this->assertTrue(AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever') === TRUE, 'Label "whatever" is visible.');
      }

    }

Pour que les méthodes de test soient appelées par PHPUnit, elles doivent commencer par `test` en minuscules.

(Si vous avez regardé d'autres tutoriels sur les tests unitaires dans Drupal, vous avez peut-être remarqué que les tests unitaires de Drupal ne sont pas basés sur `PHPUnit\Framework\TestCase` mais sur `Drupal\Tests\UnitTestCase`. Ce dernier fournit du code d'aide utile, mais pas essentiel. Dans notre cas, utiliser PHPUnit directement, sans Drupal, signifie que nous ne dépendons pas de Drupal pour exécuter notre code, et que nous pouvons mieux comprendre les subtilités de PHPUnit.)

### scripts/ci.sh

Enfin, nous devrons modifier un peu ./scripts/ci.sh :

    docker run --rm -v "$(pwd)":/app phpunit/phpunit \
      --group myproject

Ajouter `-v "$(pwd)":/app` partage le code de notre ordinateur ou serveur hôte avec un répertoire nommé `/app` dans le conteneur Docker de PHPUnit, de sorte que PHPUnit a réellement accès à notre code. `--group myproject` exécute tous les tests du groupe « myproject » (rappelez-vous que dans `tests/AutoEntityLabelManagerTest.php`, nous avons ajouté `@group myproject` au commentaire de la classe).

[Voici les changements que nous avons faits à notre code](https://github.com/dcycle/unit-test-tutorial/compare/circle-ci...first-problem).

Exécuter notre premier test... et rencontrer notre premier problème
-----

Avec tous ces changements en place, si vous exécutez `./scripts/ci.sh`, vous devriez avoir ce résultat :

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

...et cette erreur fatale...

    PHP Fatal error:  Trait 'Drupal\Core\StringTranslation\StringTranslationTrait' not found in /app/src/AutoEntityLabelManager.php on line 16
    ...

Que se passe-t-il donc ici? Il s'avère que `AutoEntityLabelManager` [utilise quelque chose appelé `StringTranslationTrait`](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L16). Un trait PHP est un modèle de partage de code. C'est un sujet fascinant et très utile pour écrire du code testable (nous y viendrons plus tard); mais pour l'instant nous n'en avons pas besoin et ne nous en soucions pas vraiment, il ne fait que nuire à notre test. Nous devons d'une façon ou d'une autre dire à PHPUnit que [Drupal\Core\StringTranslation\StringTranslationTrait](https://github.com/dcycle/unit-test-tutorial/blob/first-problem/src/AutoEntityLabelManager.php#L5) doit exister, _mais que nous ne nous soucions pas vraiment -- pour l'instant -- de ce qu'il fait_.

C'est là qu'intervient notre fichier `phpunit-bootstrap.php`. Nous pouvons y définir `Drupal\Core\StringTranslation\StringTranslationTrait` pour que PHP ne se plaigne pas de son absence.

Dans phpunit-autoload.php, ajoutez un require de phpunit-bootstrap.php :

    require_once 'phpunit-bootstrap.php';

Et dans phpunit-bootstrap.php, définissez une version factice de Drupal\Core\StringTranslation\StringTranslationTrait :

    <?php

    /**
     * @file
     *
     * PHPUnit knows nothing about Drupal. Declare required classes here.
     */

    namespace Drupal\Core\StringTranslation {
      trait StringTranslationTrait {}
    }

[Voici le diff dans notre dépôt](https://github.com/dcycle/unit-test-tutorial/compare/first-problem...first-running-test).

Exécuter notre premier test réussi!
-----

C'est un grand jour pour vous, _le jour de votre premier test réussi_ :

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

    .                                                                   1 / 1 (100%)

    Time: 124 ms, Memory: 4.00MB

    OK (1 test, 1 assertion)

Grâce à la magie de Docker, on peut trouver le même résultat dans [le test équivalent de notre infrastructure de CI](https://circleci.com/gh/dcycle/unit-test-tutorial/3) (en dépliant la section « Tests ») une fois que nous poussons notre code sur Github.

Présentation des _fournisseurs_ (providers) de test
-----

Bon, nous entrons maintenant dans le jargon de PHPUnit. Pour présenter le concept de fournisseurs de test, considérez ceci : presque chaque fois que nous exécutons un test, nous aimerions bombarder notre _unité_ (notre méthode PHP) d'une variété d'entrées et de sorties attendues, et confirmer que notre unité fonctionne toujours comme prévu.

Le code de test de base est toujours le même, mais les entrées et les sorties attendues changent.

Considérez notre test actuel :

    /**
     * Test for auto_entitylabel_entity_label_visible().
     *
     * @cover ::auto_entitylabel_entity_label_visible
     */
    public function testAuto_entitylabel_entity_label_visible() {
      $this->assertTrue(AutoEntityLabelManager::auto_entitylabel_entity_label_visible('whatever') === TRUE, 'Label "whatever" is visible.');
    }

Appeler notre méthode avec « whatever » devrait peut-être donner TRUE, mais nous pourrions aussi vouloir tester d'autres entrées pour couvrir tous les cas d'utilisation possibles de la méthode. Dans notre cas, en regardant [la méthode](https://github.com/dcycle/unit-test-tutorial/blob/circle-ci/src/AutoEntityLabelManager.php#L359-L366), nous pouvons raisonnablement supposer que l'appeler avec « profile2 » devrait donner FALSE. Encore une fois, je ne sais pas trop pourquoi; dans le contexte de ce tutoriel, tout ce que je veux, c'est m'assurer que la méthode fonctionne comme prévu.

La réponse est donc de séparer le code de test des entrées et des sorties attendues. C'est là qu'intervient le _fournisseur_. Nous ajouterons des arguments au code de test, et définirons une fonction distincte qui appelle notre code de test avec différents arguments. Le résultat final ressemble à ceci (j'aime aussi faire un print_r() des sorties attendue et réelle au cas où elles différeraient, mais ce n'est pas obligatoire) :

    /**
     * Test for auto_entitylabel_entity_label_visible().
     *
     * @param string $message
     *   The test message.
     * @param string $input
     *   Input string.
     * @param bool $expected
     *   Expected output.
     *
     * @cover ::auto_entitylabel_entity_label_visible
     * @dataProvider providerAuto_entitylabel_entity_label_visible
     */
    public function testAuto_entitylabel_entity_label_visible(string $message, string $input, bool $expected) {
      $output = AutoEntityLabelManager::auto_entitylabel_entity_label_visible($input);

      if ($output != $expected) {
        print_r([
          'output' => $output,
          'expected' => $expected,
        ]);
      }

      $this->assertTrue($output === $expected, $message);
    }

    /**
     * Provider for testAuto_entitylabel_entity_label_visible().
     */
    public function providerAuto_entitylabel_entity_label_visible() {
      return [
        [
          'message' => 'Label "whatever" is visible',
          'input' => 'whatever',
          'expected' => TRUE,
        ],
        [
          'message' => 'Label "profile2" is invisible',
          'input' => 'profile2',
          'expected' => FALSE,
        ],
        [
          'message' => 'Empty label is visible',
          'input' => '',
          'expected' => TRUE,
        ],
      ];
    }

[Voici le diff dans GitHub](https://github.com/dcycle/unit-test-tutorial/compare/first-running-test...provider).

À ce stade, nous avons une méthode de test appelée avec trois ensembles de données différents; la même méthode est donc exécutée trois fois, et l'exécution du test affiche maintenant trois points :

    $ ./scripts/ci.sh
    PHPUnit 6.5.13 by Sebastian Bergmann, Julien Breux (Docker) and contributors.

    ...                                                                 3 / 3 (100%)

    Time: 232 ms, Memory: 4.00MB

    OK (3 tests, 3 assertions)

Décomposer les fonctions monstres
-----

Ce doit être la nature humaine : avec le temps, pendant le développement, les fonctions tendent à devenir de plus en plus longues, et de plus en plus complexes. Les fonctions de plus de quelques lignes sont souvent difficiles à tester, en raison du grand nombre de chemins d'exécution possibles, surtout s'il y a plusieurs niveaux d'instructions de contrôle.

Prenons comme exemple [auto_entitylabel_prepare_entityform()](https://github.com/dcycle/unit-test-tutorial/blob/provider/auto_entitylabel.module#L69-L114). Avec ses multiples instructions switch et if, elle a une [complexité cyclomatique](https://pdepend.org/documentation/software-metrics/cyclomatic-complexity.html) de 7, la plus élevée de ce code, selon l'outil d'analyse statique [Pdepend](https://pdepend.org/). Si vous êtes curieux de connaître votre complexité cyclomatique, vous pouvez utiliser la magie de Docker, exécuter ce qui suit, et regarder `./php_code_quality/pdepend_output.xml` :

    mkdir -p php_code_quality && docker run -it --rm -v "$PWD":/app -w /app adamculp/php-code-quality:latest php /usr/local/lib/php-code-quality/vendor/bin/pdepend --suffix='php,module' --summary-xml='./php_code_quality/pdepend_output.xml' .

Voir [adamculp/php-code-quality](https://hub.docker.com/r/adamculp/php-code-quality) pour plus de détails. Mais je m'écarte du sujet...

Tester cela complètement demanderait près de 2 à la puissance 7 fournisseurs de test; le plus facile est donc de décomposer la fonction en fonctions plus petites ayant une complexité cyclomatique plus faible (c'est-à-dire moins d'instructions de contrôle). Nous y viendrons dans un instant, mais d'abord...

Le code procédural n'est pas testable, utilisez des méthodes de classe
-----

À l'exception des fonctions pures, le code procédural comme notre `auto_entitylabel_prepare_entityform()`, ainsi que les méthodes privées et statiques, ne sont pas testables avec des objets fictifs (mock objects, que nous verrons plus tard). Par conséquent, tout code que vous voulez tester devrait exister dans une classe. Pour nos besoins, nous mettrons `auto_entitylabel_prepare_entityform()` dans une classe [Singleton](https://en.wikipedia.org/wiki/Singleton_pattern), [comme ceci](https://github.com/dcycle/unit-test-tutorial/compare/provider...procedural-to-class), et la nommerons `prepareEntityForm()`. (Vous n'êtes pas obligé d'utiliser un Singleton; vous pouvez utiliser un service Drupal ou ce que vous voulez, pourvu que tout ce que vous voulez tester soit une méthode de classe non statique.)

Notre deuxième test
-----

Nous avons donc mis notre code procédural dans une classe. Mais le problème demeure : il est trop complexe pour être entièrement couvert par des tests unitaires; comme prochaine étape, je recommande donc d'extraire chirurgicalement seulement les parties de la méthode que nous voulons tester, et de les mettre dans une méthode distincte. Concentrons-nous sur [ces lignes de code](https://github.com/dcycle/unit-test-tutorial/blob/procedural-to-class/src/AutoEntityLabelSingleton.php#L52-L54), qui peuvent mener à [ce changement dans notre code](https://github.com/dcycle/unit-test-tutorial/compare/procedural-to-class...split-monster).

Objets et méthodes fictifs (mocks), et bouchons (stubs)
-----

Considérons un scénario où nous voulons ajouter des tests à [EntityLabelNotNullConstraintValidator::validate()](https://github.com/dcycle/unit-test-tutorial/blob/split-monster/src/Plugin/Validation/EntityLabelNotNullConstraintValidator.php#L46-L61).

Commençons par diviser la méthode validate en plus petites parties, [comme ceci](https://github.com/dcycle/unit-test-tutorial/compare/split-monster...split-validate-method). Nous nous concentrerons maintenant sur le test d'une méthode plus facile à gérer, avec une complexité cyclomatique plus faible :

    /**
     * Manage typed data if it is valid.
     *
     * @return bool
     *   FALSE if the parent class validation should be called.
     */
    public function manageTypedData() : bool {
      $typed_data = $this->getTypedData();
      if ($typed_data instanceof FieldItemList && $typed_data->isEmpty()) {
        return $this->manageValidTypedData($typed_data);
      }
      return FALSE;
    }

Rappelez-vous que dans les tests unitaires, **nous ne testons que des unités individuelles de code**. Dans ce cas, l'unité de code que nous testons est manageTypedData(), ci-dessus.

Pour tester manageTypedData() **et rien d'autre**, conceptuellement, **nous devons supposer que getTypedData() et manageValidTypedData() font leur travail; nous ne les appellerons pas, mais les remplacerons par des méthodes bouchons dans un objet fictif.**

Nous voulons éviter d'appeler getTypedData() et manageValidTypedData() parce que cela nuirait à notre test de manageTypedData() -- nous devons _simuler_ (mock) getTypedData() et manageValidTypedData().

Lorsque nous testons `manageTypedData()` de cette façon, nous devons remplacer les vraies méthodes `getTypedData()` et `manageValidTypedData()` par des méthodes fictives et leur faire retourner ce que nous voulons.

PHPUnit y parvient en faisant une copie de notre classe `EntityLabelNotNullConstraintValidator`, où `getTypedData()` et `manageValidTypedData()` sont remplacées par nos propres méthodes, qui retournent ce que nous voulons. Dans le contexte de notre test, nous n'instancions donc pas `EntityLabelNotNullConstraintValidator`, mais plutôt une version fictive de cette classe dans laquelle nous remplaçons certaines méthodes. Voici comment instancier cette classe :

    $object = $this->getMockBuilder(EntityLabelNotNullConstraintValidator::class)
      ->setMethods([
        'getTypedData',
        'manageValidTypedData',
      ])
      ->disableOriginalConstructor()
      ->getMock();
    // We don't care how getTypedData() figures out what to return to
    // manageTypedData, but we do want to see how our function will react
    // to a variety of possibilities.
    $object->method('getTypedData')
      ->willReturn($input);
    // We will assume manageValidTypedData() is doing its job; that's not
    // what were are testing here. For our test, it will always return TRUE.
    $object->method('manageValidTypedData')
      ->willReturn(TRUE);

Dans l'exemple ci-dessus, notre nouvel objet se comporte exactement comme `EntityLabelNotNullConstraintValidator`, sauf que `getTypedData()` retourne $input (que nous définirons dans un _fournisseur_), et que `manageValidTypedData()` retourne toujours TRUE.

Gardez à l'esprit que les méthodes privées ne peuvent pas être simulées; pour cette raison, j'évite généralement de les utiliser; utilisez plutôt des méthodes protégées.

[Voici notre test initial](https://github.com/dcycle/unit-test-tutorial/compare/split-validate-method...manageTypedData-test1).

Notre fournisseur, à ce stade, s'assure seulement que si `getTypedData()` retourne un `new \stdClass()` **qui n'est pas une `instanceof` FieldItemList**, la méthode que nous testons retournera FALSE.

[Voici comment nous pourrions étendre notre fournisseur](https://github.com/dcycle/unit-test-tutorial/compare/manageTypedData-test1...anon-class) pour nous assurer que notre méthode réagit correctement si `getTypedData()` retourne un **FieldItemList** dont la méthode `isEmpty()` retourne TRUE, et FALSE.

Tester des méthodes protégées
-----

Disons que nous voulons tester (partiellement) la méthode protégée [AutoEntityLabelManager::getConfig()](https://github.com/dcycle/unit-test-tutorial/blob/anon-class/src/AutoEntityLabelManager.php#L281-L295); nous devons introduire une nouvelle astuce.

[Commencez par regarder notre code de test, qui échoue](https://github.com/dcycle/unit-test-tutorial/compare/anon-class...fail-protected). Si vous essayez de l'exécuter, vous obtiendrez :

    There was 1 error:

    1) Drupal\auto_entitylabel\Tests\AutoEntityLabelManagerTest::testGetConfig
    Error: Cannot access protected property Mock_AutoEntityLabelManager_0f5704cf::$config

Nous voulons donc tester une méthode protégée (`getConfig()`) et, pour la tester, nous devons modifier une propriété protégée (`$config`). Les deux entraîneront des échecs de type « Cannot access ».

La solution est d'utiliser une astuce appelée réflexion de classe; c'est un peu opaque, mais cela nous permet d'accéder aux propriétés et méthodes protégées.

[Regardez quelques changements qui donnent une version fonctionnelle de notre test](https://github.com/dcycle/unit-test-tutorial/compare/fail-protected...reflection).

Le copier-coller est peut-être votre meilleur ami ici, parce que ce concept joue un peu avec l'esprit. Mais essentiellement, une ReflectionClass nous permet de récupérer des propriétés et des méthodes _comme objets_, puis de définir leur visibilité avec les méthodes de ces objets, puis de définir leurs valeurs ou de les appeler avec leurs propres méthodes... Comme je l'ai dit, le copier-coller est une bonne chose, parfois.

Une note sur le test de classes abstraites
-----

Il n'y a pas de classes abstraites dans Auto Entity Label, mais si vous voulez tester une classe abstraite, voici comment créer un objet fictif :

    $object = $this->getMockBuilder(MyAbstractClass::class)
      ->setMethods(NULL)
      ->disableOriginalConstructor()
      ->getMockForAbstractClass();

Utiliser des traits
-----

Considérez le scénario suivant : une bonne partie de votre code utilise l'ancienne méthode `drupal_set_message()`. Vous pourriez avoir quelque chose comme :

    class a extends some_class {
      public function a() {
        ...
        drupal_set_message('hello');
        ...
      }
    }

    class b extends some_other_class {
      public function b() {
        ...
        drupal_set_message('world');
        ...
      }
    }

Vos tests se plaindront si vous essayez d'appeler ou de simuler `drupal_set_message()` dans les tests unitaires de `a::a()` ou de `b::b()`, parce que `drupal_set_message()` est procédurale et qu'on ne peut pas en faire grand-chose (heureusement, il y a de moins en moins de code procédural dans les modules Drupal, mais vous en trouverez encore beaucoup).

Pour que `drupal_set_message()` puisse être simulée, vous pourriez faire quelque chose comme :

    class a extends some_class {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
      public function a() {
        ...
        $this->drupalSetMessage('hello');
        ...
      }
    }

    class b extends some_other_class {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
      public function b() {
        ...
        $this->drupalSetMessage('world');
        ...
      }
    }

Maintenant, toutefois, nous sommes en territoire de duplication de code, ce qui n'est pas cool (bon, pas grand-chose de ce que nous faisons n'est cool, en tout cas pas au sens traditionnel). Nous ne pouvons pas définir une classe de base ayant `drupalSetMessage()` comme méthode, parce que PHP ne permet pas (et ne devrait probablement pas permettre) l'héritage multiple. C'est là qu'interviennent les traits, une technique de réutilisation de code parfaitement adaptée à cette situation :

    trait commonMethodsTrait {
      protected method drupalSetMessage($x) {
        drupal_set_message($x);
      }
    }

    class a extends some_class {
      use commonMethodsTrait;

      public function a() {
        ...
        $this->drupalSetMessage('hello');
        ...
      }
    }

    class b extends some_other_class {
      use commonMethodsTrait;

      public function b() {
        ...
        $this->drupalSetMessage('world');
        ...
      }
    }

Drupal utilise beaucoup cette technique : la méthode `t()` est disséminée dans la plus grande partie du cœur et de contrib; plus tôt dans cet article, nous avons rencontré [StringTranslationTrait](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21StringTranslation%21StringTranslationTrait.php/trait/StringTranslationTrait/8.2.x); il permet aux développeurs d'utiliser `$this->t()` au lieu de l'ancienne `t()`, ce qui permet de la simuler lorsqu'on teste des méthodes qui l'utilisent. L'avantage de cette approche est que nous n'avons même pas besoin du `StringTranslationTrait` de Drupal pour exécuter nos tests; nous pouvons simuler t() même si une [version factice de `StringTranslationTrait`](https://github.com/dcycle/unit-test-tutorial/blob/reflection/phpunit-bootstrap.php#L10) est utilisée.

[Voyez ce test pour un exemple](https://github.com/dcycle/unit-test-tutorial/compare/reflection...test-t).

Et Javascript, Python et les autres langages?
-----

PHP a PHPUnit; d'autres langages ont aussi leurs suites de tests, qui peuvent elles aussi fonctionner dans Docker. Javascript a [AVA](https://github.com/avajs/ava); [Python a unittest](https://docs.python.org/2/library/unittest.html).

Tous les cadres de tests unitaires permettent la simulation (mocking).

Regardons d'un peu plus près [AVA](https://github.com/avajs/ava); comme nous ne voulons pas l'installer et le maintenir sur toutes les machines de nos développeurs et sur notre serveur de CI, nous utiliserons une [version Docker d'AVA](https://github.com/dcycle/docker-ava). Nous pouvons télécharger ce projet et, plus précisément, exécuter les tests de l'[exemple 3](https://github.com/dcycle/docker-ava/tree/master/example03) :

    git clone git@github.com:dcycle/docker-ava.git
    docker run -v $(pwd)/example03/test:/app/code \
      -v $(pwd)/example03/code:/mycode dcycle/ava

Le résultat, encore une fois grâce à la magie de Docker, devrait être :

    1 passed

Que se passe-t-il donc ici? Nous avons [un exemple de code Javascript](https://github.com/dcycle/docker-ava/blob/master/example03/code/dangerlevel.js) contenant une fonction que nous voulons tester :

    module.exports = {
      dangerlevel: function(){
        return this.tsunamidangerlevel() * 4 + this.volcanodangerlevel() * 10;
      },

      tsunamidangerlevel: function(num){
        // Call some external API.
        return this_will_fail_during_testing();
        // During tests, we want to ignore this function.
      },

      volcanodangerlevel: function(num){
        // Call some external API.
        return this_will_fail_during_testing();
        // During tests, we want to ignore this function.
      }
    }

Dans ce cas précis, nous voulons simuler `tsunamidangerlevel()` et `volcanodangerlevel()` pendant les tests unitaires : peu nous importe que `this_will_fail_during_testing()` soit inconnue de notre code de test. Notre test [pourrait ressembler à ceci](https://github.com/dcycle/docker-ava/blob/master/example03/test/test.js) :

    import test from 'ava'
    import sinon from 'sinon'

    var my = require('/mycode/dangerlevel.js');

    test('Danger level is correct', t => {
      sinon.stub(my, 'tsunamidangerlevel').returns(1);
      sinon.stub(my, 'volcanodangerlevel').returns(2);

      t.true(my.dangerlevel() == 24);
    })

Ce que nous disons ici, c'est que si `tsunamidangerlevel()` retourne 1 et que `volcanodangerlevel()` retourne 2, alors `dangerlevel()` devrait retourner 24.

Le testbot de Drupal
-----

**Mise à jour (10 décembre 2019) : [jusqu'à ce que ce problème soit corrigé](https://github.com/dcycle/drupal-tester/issues/2), je recommande d'utiliser la technique CircleCI et de ne pas tester sur l'infrastructure de Drupal.**

Drupal a sa propre infrastructure d'intégration continue, ou testbot. Il est un peu plus exigeant d'en reproduire les résultats localement; vous pourriez quand même vouloir l'utiliser si vous développez un module Drupal, et vous devrez l'utiliser si vous soumettez des correctifs au cœur.

En fait, il est possible de modifier un peu notre code pour lui permettre de fonctionner sur le testbot de Drupal _et_ sur CircleCI.

[Voici quelques changements à notre code qui permettent exactement cela](https://github.com/dcycle/unit-test-tutorial/compare/test-t...drupaltestbot). Passons en revue les changements nécessaires :

* Les tests doivent être dans `./tests/src/Unit`;
* Le nom de @group devrait être unique à votre projet (vous pouvez utiliser le nom machine de votre projet);
* Les tests devraient avoir l'espace de noms `Drupal\Tests\my_project_machine_name\Unit` ou `Drupal\Tests\my_project_machine_name\Unit\Sub\Folder` (par exemple `Drupal\Tests\my_project_machine_name\Unit\Plugin\Validation`);
* Les tests unitaires ont accès au code de Drupal. C'est en fait assez agaçant; par exemple, nous ne pouvons [plus simplement créer une classe anonyme pour FieldItemList](https://github.com/dcycle/unit-test-tutorial/compare/test-t...drupaltestbot#diff-5a0a42c64de5d295f959f87167210018R62-L87), mais devons plutôt créer un objet fictif avec `disableOriginalConstructor()`; c'est parce que le code de test, connaissant Drupal, sait que FieldItemList exige des paramètres pour son constructeur, et se plaint donc lorsqu'il n'y en a pas (dans le cas d'un objet anonyme).

Pour m'assurer que cela fonctionne, j'ai créé un projet (il doit s'agir d'un projet complet, pour autant que je sache, et non d'un projet bac à sable, ou du moins je n'ai pas trouvé comment le faire avec un projet bac à sable) à [Unit Test Tutorial](https://www.drupal.org/project/unit_test_tutorial). J'ai ensuite activé les tests automatisés dans l'[onglet Automated testing](https://www.drupal.org/node/3088433/qa).

Les résultats peuvent être vus sur [le testbot de Drupal](https://dispatcher.drupalci.org/job/drupal_contrib/60976/console). Cherchez précisément ces lignes :

    20:32:38 Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelSingletonT   2 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelManagerTes   4 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\Plugin\Validation\EntityL   1 passes
    20:32:38 Drupal\Tests\auto_entitylabel\Unit\Form\AutoEntityLabelFormT   1 passes

Mon principal agacement avec le testbot de Drupal est qu'il est difficile de tester localement; il faut avoir accès à une instance Drupal avec PHPUnit installé comme dépendance de développement, et à une base de données. Pour y remédier, le projet Docker [Drupal Tester](http://github.com/dcycle/drupal-tester/blob/master/README.md) peut être utilisé pour exécuter localement des tests semblables à ceux de Drupal; voici comment :

    git clone https://github.com/dcycle/drupal-tester.git
    cd drupal-tester/
    mkdir -p modules
    cd modules
    git clone --branch 8.x-1.x https://git.drupalcode.org/project/unit_test_tutorial.git
    cd ..
    ./scripts/test.sh "--verbose --suppress-deprecations unit_test_tutorial"
    docker-compose down -v

Cela vous donnera plus ou moins les mêmes résultats que le testbot de Drupal :

    Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelManagerTes   4 passes
    Drupal\Tests\auto_entitylabel\Unit\AutoEntityLabelSingletonT   2 passes
    Drupal\Tests\auto_entitylabel\Unit\Form\AutoEntityLabelFormT   1 passes
    Drupal\Tests\auto_entitylabel\Unit\Plugin\Validation\EntityL   1 passes

En conclusion
-----

Notre promesse, dans le titre de cet article, est « Commencez dès aujourd'hui les tests unitaires de votre code PHP ». J'espère que les astuces présentées ici vous permettront de faire exactement cela. Mon conseil, chers testeurs, est de **commencer par utiliser Docker localement**, **puis de vous assurer que l'intégration continue est en place (sur le testbot de Drupal ou CircleCI ou, comme dans notre exemple, les deux)**, et **_seulement ensuite_ de commencer à tester**.

Bonne programmation!
