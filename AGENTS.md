## Project Info

This project is an example on how to use [Zag.js](https://zagjs.com/) UI components with [Alpine.js](https://alpinejs.dev/).
The structure intentionally mirrors the [next-ts example](https://github.com/chakra-ui/zag/tree/v2/examples/next-ts).
While tests are included, as package version `2.0.0-next.4` is behind `upstream/v2`, many fail and thus should be ignored.

## Adding Examples

`./scripts/copy-component.sh` copies related files from a local clone of `upstream/v2`.
The agent's main job is to translate React `.tsx` files into valid `.astro` files.
Basic document is available at `./src/pages/index.md`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Astro Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Alpine.js Documentation

- [Basic](https://alpinejs.dev/start-here)
- [Extending](https://alpinejs.dev/advanced/extending)
