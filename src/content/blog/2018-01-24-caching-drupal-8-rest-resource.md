---
title:  "Caching a Drupal 8 REST resource"
translated_title: "Mettre en cache une ressource REST de Drupal 8"
date:   2018-01-24
tags:
  - planet
  - blog
id: 2018-01-24
permalink: /blog/2018-01-24/caching-drupal-8-rest-resource/
redirect_from:
  - /blog/2018-01-24/
---

<!-- lang: en -->

Here are a few things I learned about caching for REST resources.

There are probably better ways to accomplish this, but here is what works for me.

Let's say we have a REST resource that looks something like this in `.../my_module/src/Plugin/rest/resource/MyRestResource.php` and we have enabled it using the [Rest UI](https://www.drupal.org/project/restui) module and given anonymous users permission to view it:

    <?php

    namespace Drupal\my_module\Plugin\rest\resource;

    use Drupal\rest\ResourceResponse;

    /**
     * This is just an example.
     *
     * @RestResource(
     *   id = "this_is_just_an_example",
     *   label = @Translation("Display the title of node 1"),
     *   uri_paths = {
     *     "canonical" = "/api/v1/get"
     *   }
     * )
     */
    class MyRestResource extends ResourceBase {

      /**
       * {@inheritdoc}
       */
      public function get() {
        $node = node_load(1);
        $response = new ResourceResponse(
          [
            'title' => $node->getTitle(),
            'time' => time(),
          ]
        );
        return $response;
      }

    }

Now, we can visit http://example.localhost/api/v1/get?_format=json and we will see something like:

    {"title":"Some Title","time":1516803204}

Reloading the page, 'time' stays the same. That means caching is working; we are not re-computing our Json output each time someone requests it.

How to invalidate the cache when the title changes.
-----

If we edit node 1 and change its title to, say, "Another title", and reload http://example.localhost/api/v1/get?_format=json, we'll see the old title. To make sure the cache is invalidated when this happens, we need to provide **cacheability metadata** to our response telling it when it needs to be recomputed.

Our node, when it's loaded, contains within it all the caching metadata needed to describe when it should be recomputed: when the title changes, when new filters are added to the text format that's being used, etc. We can add this information to our ResourceResponse like this:

    ...
    $response->addCacheableDependency($node);
    return $response;
    ...

When we clear our cache with `drush cr` and reload our page, we'll see something like:

    {"title":"Another title","time":1516804411}

Even more fun is changing the title of node 1 and reloading our Json page, and seeing the title and time change _without clearing the cache_:

    {"title":"Yet another title","time":1516804481}

How to set custom cache invalidation events
-----

Let's say you want to trigger a cache rebuild for some reason other than those defined by the node itself (title change, etc.).

A real-world example might be events: an "upcoming events" page should only display events which start later than now. If we invalidate the cache every day, then we'll never show yesterday's events in our events feed. Here, we need to add our custom cache invalidation event, in this case "rebuild events feed".

For the purpose of this demo, we won't actually build an events feed, but we'll see how cron might be able to trigger cache invalidation.

Let's add the following code to our response:

    ...
    use Drupal\Core\Cache\CacheableMetadata;
    ...
    $response->addCacheableDependency($node);
    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray([
      '#cache' => [
        'tags' => [
          'rebuild-events-feed',
        ],
      ],
    ]));
    return $response;
    ...

This uses Drupal's [cache tags](https://www.drupal.org/docs/8/api/cache-api/cache-tags) concept and tells Drupal that when the cache tag 'rebuild-events-feed' is invalidated, all cacheable responses which have that cache tag should be invalidated as well. I prefer this to the 'max-age' cache tag because it allows us more fine-grained control over when to invalidate our caches.

On cron, we could only invalidate 'rebuild-events-feed' if events have passed since our last invalidation of that tag, for example.

For this example, we'll just invalidate it manually. Clear your cache to begin using the new code (`drush cr`), then load the page, you will see something like:

    {"hello":"Yet another title","time":1516805677}

As always, the time remains the same no matter how many times you reload the page.

Let's say you are in the midst of a cron run and you have determined that you need to invalidate your cache for response which have the cache tag 'rebuild-events-feed', you can run:

    \Drupal::service('cache_tags.invalidator')->invalidateTags(['rebuild-events-feed'])

Let's do it in Drush to see it in action:

    drush ev "\Drupal::service('cache_tags.invalidator')->\
      invalidateTags(['rebuild-events-feed'])"

We've just invalidated our 'rebuild-events-feed' tag and, hence, Responses that use it.

The dreaded "leaked metadata" error
-----

This one is beyond my competence level, but I wanted to mention it anyway.

Let's say you want to output your node's URL to Json, you might consider computing it using `$node->toUrl()->toString()`. This will give us "/node/1".

Let's add it to our code:

    ...
    'title' => $node->getTitle(),
    'url' => $node->toUrl()->toString(),
    'time' => time(),
    ...

This results in a very [ugly error which completely breaks your site (at least at the time of this writing)](https://www.drupal.org/project/drupal/issues/2638686): "The controller result claims to be providing relevant cache metadata, but leaked metadata was detected. Please ensure you are not rendering content too early.".

The problem, it seems, is that Drupal detects that the [URL object](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Url.php/class/Url/8.2.x), like the node we saw earlier, contains its own internal information which tells it when its cache should be invalidated. Converting it to a string prevents the Response from being informed about that information somehow (again, if someone can explain this better than me, please leave a comment), so an exception is thrown.

The ['toString()' function](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Url.php/function/Url%3A%3AtoString/8.4.x) has an optional parameter, "$collect_bubbleable_metadata", which can be used to get not just a string, but also information about when its cache should be invalidated. In Drush, this will look like something like:

    drush ev 'print_r(node_load(1)->toUrl()->toString(TRUE))'
    Drupal\Core\GeneratedUrl Object
    (
        [generatedUrl:protected] => /node/1
        [cacheContexts:protected] => Array
            (
            )

        [cacheTags:protected] => Array
            (
            )

        [cacheMaxAge:protected] => -1
        [attachments:protected] => Array
            (
            )

    )

This changes the return type of toString(), though: toString() no longer returns a string but a [GeneratedUrl](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21GeneratedUrl.php/class/GeneratedUrl/8.2.x), so this won't work:

    ...
    'title' => $node->getTitle(),
    'url' => $node->toUrl()->toString(TRUE),
    'time' => time(),
    ...

It gives us the error "Could not normalize object of type Drupal\Core\GeneratedUrl, no supporting normalizer found".

ohthehugemanatee [commented on Drupal.org](https://www.drupal.org/project/drupal/issues/2638686#comment-12282657) on how to fix this. Integrating his suggestion, our code now looks like:

    ...
    $url = $node->toUrl()->toString(TRUE);
    $response = new ResourceResponse(
      [
        'title' => $node->getTitle(),
        'url' => $url->getGeneratedUrl(),
        'time' => time(),
      ]
    );
    $response->addCacheableDependency($node);
    $response->addCacheableDependency($url);
    ...

This will now work as expected.

With all the fun we're having, though, let's take this a step further, let's say we want to export the feed of frontpage items in our Response:

    $url = $node->toUrl()->toString(TRUE);
    $view = \Drupal\views\Views::getView("frontpage"); 
    $view->setDisplay("feed_1");
    $view_render_array = $view->render();
    $rendered_view = render($view_render_array);

    $response = new ResourceResponse(
      [
        'title' => $node->getTitle(),
        'url' => $url->getGeneratedUrl(),
        'view' => $rendered_view,
        'time' => time(),
      ]
    );
    $response->addCacheableDependency($node);
    $response->addCacheableDependency($url);
    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray($view_render_array));

You will not be surpised to see the "leaked metadata was detected" error again... In fact you have come to love and expect this error at this point.

Here is where I'm completely out of my league; according to Crell, ["[i]f you [use render() yourself], you're wrong and you should fix your code "](https://www.drupal.org/project/drupal/issues/2450993#comment-10084498), but I'm not sure how to get a rendered view without using render() myself... I've implemented a variation on a [comment on Drupal.org by mikejw](https://www.drupal.org/project/drupal/issues/2638686#comment-12381959) suggesting using different _render context_ to prevent Drupal from complaining.

    $view_render_array = NULL;
    $rendered_view = NULL;
    \Drupal::service('renderer')->executeInRenderContext(new RenderContext(), function () use ($view, &$view_render_array, &$rendered_view) {
      $view_render_array = $view->render();
      $rendered_view = render($view_render_array);
    });

If we check to make sure we have this line in our code:

    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray($view_render_array));

we're telling our Response's cache to invalidate whenever our view's cache invaliates. So, for example, if we have several nodes promoted to the front page in our view, we can modify any one of them and our entire Response's cache will be invalidated and rebuilt.

Resources and further reading
-----

* [Stack Exchange Drupal Answers: How can I use the same render cache but for json?](https://drupal.stackexchange.com/questions/219239/how-can-i-use-the-same-render-cache-but-for-json)
* [Cached JSON responses in Drupal 8, Aaron Crosman, May 6, 2017, Spinning Code blog](https://spinningcode.org/2017/05/cached-json-responses-in-drupal-8/)
* [Drupal.org issue: Generating cacheable responses results in Logic Exception](https://www.drupal.org/project/drupal/issues/2745475)
* [Drupal.org Issue: Exception in EarlyRenderingControllerWrapperSubscriber is a DX nightmare, remove it](https://www.drupal.org/project/drupal/issues/2638686)
* [Cache tags explained](https://www.drupal.org/docs/8/api/cache-api/cache-tags)
* [Using normalizers to alter REST JSON structure in Drupal 8,, Edward Chan, March 22, 2017, Mediacurrent](http://www.mediacurrent.com/blog/using-normalizers-alter-rest-json-structure-drupal-8)
* [ModifiedResourceResponse](https://api.drupal.org/api/drupal/core!modules!rest!src!ModifiedResourceResponse.php/8.2.x), to return responses which are never cached.

<!-- lang: fr -->

Voici quelques choses que j'ai apprises sur la mise en cache des ressources REST.

Il y a probablement de meilleures façons d'y arriver, mais voici ce qui fonctionne pour moi.

Disons que nous avons une ressource REST qui ressemble à ceci dans `.../my_module/src/Plugin/rest/resource/MyRestResource.php`, que nous l'avons activée avec le module [Rest UI](https://www.drupal.org/project/restui), et que nous avons donné aux utilisateurs anonymes la permission de la voir :

    <?php

    namespace Drupal\my_module\Plugin\rest\resource;

    use Drupal\rest\ResourceResponse;

    /**
     * This is just an example.
     *
     * @RestResource(
     *   id = "this_is_just_an_example",
     *   label = @Translation("Display the title of node 1"),
     *   uri_paths = {
     *     "canonical" = "/api/v1/get"
     *   }
     * )
     */
    class MyRestResource extends ResourceBase {

      /**
       * {@inheritdoc}
       */
      public function get() {
        $node = node_load(1);
        $response = new ResourceResponse(
          [
            'title' => $node->getTitle(),
            'time' => time(),
          ]
        );
        return $response;
      }

    }

Nous pouvons maintenant visiter http://example.localhost/api/v1/get?_format=json et nous verrons quelque chose comme :

    {"title":"Some Title","time":1516803204}

En rechargeant la page, 'time' reste le même. Cela signifie que la mise en cache fonctionne; nous ne recalculons pas notre résultat Json chaque fois que quelqu'un le demande.

Comment invalider le cache lorsque le titre change
-----

Si nous modifions le nœud 1 et changeons son titre pour, disons, « Another title », puis rechargeons http://example.localhost/api/v1/get?_format=json, nous verrons l'ancien titre. Pour nous assurer que le cache est invalidé dans ce cas, nous devons fournir des **métadonnées de mise en cache** à notre réponse, pour lui dire quand elle doit être recalculée.

Notre nœud, lorsqu'il est chargé, contient toutes les métadonnées de cache nécessaires pour décrire quand il devrait être recalculé : lorsque le titre change, lorsque de nouveaux filtres sont ajoutés au format de texte utilisé, etc. Nous pouvons ajouter ces renseignements à notre ResourceResponse comme ceci :

    ...
    $response->addCacheableDependency($node);
    return $response;
    ...

Lorsque nous vidons notre cache avec `drush cr` et rechargeons notre page, nous voyons quelque chose comme :

    {"title":"Another title","time":1516804411}

Encore plus amusant : changer le titre du nœud 1, recharger notre page Json, et voir le titre et l'heure changer _sans vider le cache_ :

    {"title":"Yet another title","time":1516804481}

Comment définir des événements personnalisés d'invalidation du cache
-----

Disons que vous voulez déclencher une reconstruction du cache pour une raison autre que celles définies par le nœud lui-même (changement de titre, etc.).

Les événements sont un exemple concret : une page « événements à venir » ne devrait afficher que les événements qui commencent plus tard que maintenant. Si nous invalidons le cache tous les jours, nous n'afficherons jamais les événements d'hier dans notre flux d'événements. Ici, nous devons ajouter notre événement personnalisé d'invalidation du cache, dans ce cas « reconstruire le flux d'événements ».

Pour les besoins de cette démonstration, nous ne construirons pas réellement de flux d'événements, mais nous verrons comment cron pourrait déclencher l'invalidation du cache.

Ajoutons le code suivant à notre réponse :

    ...
    use Drupal\Core\Cache\CacheableMetadata;
    ...
    $response->addCacheableDependency($node);
    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray([
      '#cache' => [
        'tags' => [
          'rebuild-events-feed',
        ],
      ],
    ]));
    return $response;
    ...

Ceci utilise le concept d'[étiquettes de cache](https://www.drupal.org/docs/8/api/cache-api/cache-tags) (cache tags) de Drupal, et dit à Drupal que lorsque l'étiquette 'rebuild-events-feed' est invalidée, toutes les réponses pouvant être mises en cache qui ont cette étiquette devraient aussi être invalidées. Je préfère cela à l'étiquette 'max-age' parce que cela nous donne un contrôle plus fin du moment où nos caches sont invalidés.

Dans cron, nous pourrions par exemple n'invalider 'rebuild-events-feed' que si des événements sont passés depuis la dernière invalidation de cette étiquette.

Pour cet exemple, nous l'invaliderons manuellement. Videz votre cache pour commencer à utiliser le nouveau code (`drush cr`), puis chargez la page; vous verrez quelque chose comme :

    {"hello":"Yet another title","time":1516805677}

Comme toujours, l'heure reste la même, peu importe combien de fois vous rechargez la page.

Disons que vous êtes au milieu d'une exécution de cron et que vous avez déterminé que vous devez invalider votre cache pour les réponses qui ont l'étiquette 'rebuild-events-feed'; vous pouvez exécuter :

    \Drupal::service('cache_tags.invalidator')->invalidateTags(['rebuild-events-feed'])

Faisons-le dans Drush pour le voir en action :

    drush ev "\Drupal::service('cache_tags.invalidator')->\
      invalidateTags(['rebuild-events-feed'])"

Nous venons d'invalider notre étiquette 'rebuild-events-feed' et, par conséquent, les réponses qui l'utilisent.

La redoutable erreur « leaked metadata »
-----

Celle-ci dépasse mon niveau de compétence, mais je voulais quand même la mentionner.

Disons que vous voulez inclure l'URL de votre nœud dans le Json; vous pourriez envisager de la calculer avec `$node->toUrl()->toString()`. Cela nous donnera « /node/1 ».

Ajoutons-la à notre code :

    ...
    'title' => $node->getTitle(),
    'url' => $node->toUrl()->toString(),
    'time' => time(),
    ...

Cela produit une très [vilaine erreur qui brise complètement votre site (du moins au moment d'écrire ces lignes)](https://www.drupal.org/project/drupal/issues/2638686) : « The controller result claims to be providing relevant cache metadata, but leaked metadata was detected. Please ensure you are not rendering content too early. ».

Le problème, semble-t-il, est que Drupal détecte que l'[objet URL](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Url.php/class/Url/8.2.x), comme le nœud que nous avons vu plus tôt, contient ses propres renseignements internes qui lui disent quand son cache devrait être invalidé. Le convertir en chaîne empêche d'une façon ou d'une autre la réponse d'être informée de ces renseignements (encore une fois, si quelqu'un peut l'expliquer mieux que moi, veuillez laisser un commentaire); une exception est donc levée.

La [fonction 'toString()'](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21Url.php/function/Url%3A%3AtoString/8.4.x) a un paramètre facultatif, « $collect_bubbleable_metadata », qui peut servir à obtenir non seulement une chaîne, mais aussi des renseignements sur le moment où son cache devrait être invalidé. Dans Drush, cela ressemblera à ceci :

    drush ev 'print_r(node_load(1)->toUrl()->toString(TRUE))'
    Drupal\Core\GeneratedUrl Object
    (
        [generatedUrl:protected] => /node/1
        [cacheContexts:protected] => Array
            (
            )

        [cacheTags:protected] => Array
            (
            )

        [cacheMaxAge:protected] => -1
        [attachments:protected] => Array
            (
            )

    )

Cela change toutefois le type de retour de toString() : toString() ne retourne plus une chaîne mais un [GeneratedUrl](https://api.drupal.org/api/drupal/core%21lib%21Drupal%21Core%21GeneratedUrl.php/class/GeneratedUrl/8.2.x); ceci ne fonctionnera donc pas :

    ...
    'title' => $node->getTitle(),
    'url' => $node->toUrl()->toString(TRUE),
    'time' => time(),
    ...

Cela nous donne l'erreur « Could not normalize object of type Drupal\Core\GeneratedUrl, no supporting normalizer found ».

ohthehugemanatee [a commenté sur Drupal.org](https://www.drupal.org/project/drupal/issues/2638686#comment-12282657) la façon de corriger cela. En intégrant sa suggestion, notre code ressemble maintenant à :

    ...
    $url = $node->toUrl()->toString(TRUE);
    $response = new ResourceResponse(
      [
        'title' => $node->getTitle(),
        'url' => $url->getGeneratedUrl(),
        'time' => time(),
      ]
    );
    $response->addCacheableDependency($node);
    $response->addCacheableDependency($url);
    ...

Cela fonctionnera maintenant comme prévu.

Avec tout le plaisir que nous avons, allons toutefois un peu plus loin; disons que nous voulons exporter le flux des éléments de la page d'accueil dans notre réponse :

    $url = $node->toUrl()->toString(TRUE);
    $view = \Drupal\views\Views::getView("frontpage"); 
    $view->setDisplay("feed_1");
    $view_render_array = $view->render();
    $rendered_view = render($view_render_array);

    $response = new ResourceResponse(
      [
        'title' => $node->getTitle(),
        'url' => $url->getGeneratedUrl(),
        'view' => $rendered_view,
        'time' => time(),
      ]
    );
    $response->addCacheableDependency($node);
    $response->addCacheableDependency($url);
    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray($view_render_array));

Vous ne serez pas surpris de revoir l'erreur « leaked metadata was detected »... En fait, vous avez appris à l'aimer et à vous y attendre.

C'est ici que je suis complètement dépassé; selon Crell, [« [i]f you [use render() yourself], you're wrong and you should fix your code »](https://www.drupal.org/project/drupal/issues/2450993#comment-10084498) (si vous utilisez render() vous-même, vous avez tort et devriez corriger votre code), mais je ne sais pas trop comment obtenir le rendu d'une vue sans utiliser render() moi-même... J'ai mis en œuvre une variante d'un [commentaire de mikejw sur Drupal.org](https://www.drupal.org/project/drupal/issues/2638686#comment-12381959) qui suggère d'utiliser un _contexte de rendu_ différent pour empêcher Drupal de se plaindre.

    $view_render_array = NULL;
    $rendered_view = NULL;
    \Drupal::service('renderer')->executeInRenderContext(new RenderContext(), function () use ($view, &$view_render_array, &$rendered_view) {
      $view_render_array = $view->render();
      $rendered_view = render($view_render_array);
    });

Si nous nous assurons que cette ligne est dans notre code :

    $response->addCacheableDependency(CacheableMetadata::createFromRenderArray($view_render_array));

nous disons au cache de notre réponse de s'invalider chaque fois que le cache de notre vue s'invalide. Donc, par exemple, si plusieurs nœuds de notre vue sont promus en page d'accueil, nous pouvons modifier n'importe lequel d'entre eux et tout le cache de notre réponse sera invalidé et reconstruit.

Ressources et lectures complémentaires
-----

* [Stack Exchange Drupal Answers: How can I use the same render cache but for json?](https://drupal.stackexchange.com/questions/219239/how-can-i-use-the-same-render-cache-but-for-json)
* [Cached JSON responses in Drupal 8, Aaron Crosman, 6 mai 2017, blogue Spinning Code](https://spinningcode.org/2017/05/cached-json-responses-in-drupal-8/)
* [Billet Drupal.org : Generating cacheable responses results in Logic Exception](https://www.drupal.org/project/drupal/issues/2745475)
* [Billet Drupal.org : Exception in EarlyRenderingControllerWrapperSubscriber is a DX nightmare, remove it](https://www.drupal.org/project/drupal/issues/2638686)
* [Les étiquettes de cache expliquées](https://www.drupal.org/docs/8/api/cache-api/cache-tags)
* [Using normalizers to alter REST JSON structure in Drupal 8, Edward Chan, 22 mars 2017, Mediacurrent](http://www.mediacurrent.com/blog/using-normalizers-alter-rest-json-structure-drupal-8)
* [ModifiedResourceResponse](https://api.drupal.org/api/drupal/core!modules!rest!src!ModifiedResourceResponse.php/8.2.x), pour retourner des réponses qui ne sont jamais mises en cache.
