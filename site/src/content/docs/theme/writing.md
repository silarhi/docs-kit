---
title: Writing guide
description: How SILARHI documentation pages are organized and written, after the Symfony documentation standards.
sidebar:
    order: 5
---

The SILARHI documentation follows the [Symfony documentation standards](https://symfony.com/doc/current/contributing/documentation/standards.html),
adapted to Markdown and Starlight. A reader who knows the Symfony docs should find their way around any package
without reading this page; an author should read it before writing one.

## Pages

Every site has the same sections, in this order. Leave out a section the package has nothing for.

| Section             | Holds                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| **Getting started** | Installation, then the shortest path to a first working result                                  |
| **Guides**          | One page per task the reader wants to do: "Protect a form", "Purge the cache"                   |
| **Concepts**        | How it works, for the reader who wants to understand before configuring                         |
| **Reference**       | Everything, listed: configuration, Twig functions, services, commands, events, exceptions       |
| **Upgrading**       | One page per major version, and the behavior changes of each minor that need an action from you |

### Installation

The installation page answers, in this order:

1. The requirements, copied from `composer.json` (PHP, Symfony, Doctrine, extensions) and its `suggest` entries.
2. `composer require`, then what the Flex recipe does (bundle, routes, config file), then the same steps without Flex.
3. The configuration needed before the first request works: a required option, a route import, an asset.
4. A first working result, and links to the guides.

### Reference

A configuration reference lists every option, with its type, its default and what it does. One table per node:

| Option    | Type      | Default | Description                 |
| --------- | --------- | ------- | --------------------------- |
| `title`   | `string`  |         | H1 of the file. Required.   |
| `summary` | `?string` | `null`  | Blockquote under the title. |

List the public services and their IDs, the interfaces and tags to extend the package, the console commands with
their arguments and options, the events and the exceptions. A reader who wants to implement an interface or decorate
a service finds it there, not in a guide.

## Code examples

Write examples a reader can copy into their application and run.

- Start each block with a comment naming its file: `// src/Controller/ProductController.php`,
  `# config/packages/picasso.yaml`, `{# templates/product/show.html.twig #}`. Leave it out for a one-line snippet and
  for terminal commands.
- Give a PHP class its namespace (`App\…` for application code) and every `use` statement it needs, and only those.
- Mark the code you leave out with a comment: `// ...` in PHP and JavaScript, `# ...` in YAML, `{# ... #}` in Twig,
  `<!-- ... -->` in HTML. Never leave a variable undefined: define it, or fold the line that defines it.
- Use realistic names: `Product`, `invoice.pdf`, `ContactType`, never `foo`, `bar` or `test`. Use `Acme` for a
  vendor name and `example.com` for a domain.
- Write sample data in English.
- Show shell commands in a `bash` block, one command per line, without a `$` prompt: the copy button copies the block
  as it is. Show their output in a separate `text` block.
- Show configuration in YAML. In a bundle, add the PHP format in [tabs](https://starlight.astro.build/components/tabs/)
  with `syncKey="config"`, YAML first.
- Prefer real output: render examples with the package itself and check them in the CI (see
  [Components](/theme/components/#real-output-not-illustrations)).

```php
// src/Controller/ProductController.php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class ProductController extends AbstractController
{
    #[Route('/products/{id}', name: 'product_show')]
    public function show(int $id): Response
    {
        // ...
    }
}
```

## Versions

Readers do not all run the latest release. Say when a feature, an option or a behavior appeared or changed, as the
Symfony documentation does with `versionadded` and `deprecated`.

- For a section or a paragraph, use an aside:

    ```md
    :::note[Added in 2.10]
    `layout` derives `sizes`, `srcset` and the image style from the width.
    :::

    :::caution[Deprecated in 2.1]
    `legacy_mode` changes nothing since 2.1, and is removed in 3.0: delete it from your configuration.
    :::
    ```

- For an option in a table or the line under a heading, in an `.mdx` page, use the [`Since`](/theme/components/#since)
  badge.
- Give the release as readers type it in `composer require`: `2.10`, not `v2.10.0`.
- When a new major is released, remove the notes of the previous majors: everyone on the new major has them.
- Every breaking change, and every behavior change that needs an action, gets a section in the **Upgrading** page of
  its major, with the code before and after.

## Style

- Write in American English: behavior, color, initialize.
- Address the reader as "you". Don't write "we" or "our".
- Keep the reader's own people gender-neutral: "the user … they".
- Don't write basically, clearly, easy, easily, just, merely, obviously, of course, quick, quickly, simply or trivial.
  What is easy for you is the page the reader is stuck on. "Quick start", the name of the getting-started page every
  site has, is the one exception: it names a kind of page, not a promise.
- Keep sentences short, one idea each. Contractions are fine.
- Use sentence case for titles and headings: "Protecting a form", not "Protecting A Form". Starlight's own pages do
  the same; the Symfony documentation uses title case.
- Call a thing by the same name on every page: the name of its class, option or command.
- Give every image an alt text that says what it shows, starting with a capital letter and ending with a period.

## Links

- Link another page of the site with its absolute path and a trailing slash: `[presets](/guides/presets/)`, never
  `../presets/`. The build checks every link and anchor, and fails on a missing page or heading.
- Link a Symfony concept to its page of the Symfony documentation instead of explaining it again.
- Link a related page in a sentence where the reader needs it, rather than in a "See also" list at the end.

## Asides

- `:::note` for information the reader may need: a version note, a limit.
- `:::tip` for a better way to do what the page shows.
- `:::caution` for something that fails or misleads when overlooked: a deprecation, a security setting.
- `:::danger` for data loss or a security hole.

Keep them rare: a page where every other paragraph is an aside has none that stands out.
