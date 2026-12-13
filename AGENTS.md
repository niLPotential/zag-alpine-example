## Project Info

This project is an example on how to use [Zag.js](https://zagjs.com/) UI components with [Alpine.js](https://alpinejs.dev/).
The structure intentionally mirrors the [next-ts example](https://github.com/chakra-ui/zag/tree/v2/examples/next-ts).
While tests are included, as package version `2.0.0-next.5` is behind upstream commits, many fail and thus should be ignored.

## Project structure

`~/lib/` contains an Alpine adapter for Zag.
Its content resembles that of other frameworks (e.g. `@zag-js/react` or `@zag-js/vue`).
The only export is the `useZagPlugin` function, which should be used in every client script to register a Zag machine.

These directories follow the [common structure](https://docs.astro.build/en/basics/project-structure/).

- `./src/*` is mapped to the TypeScript path alias `~/*`.
- `~/pages/` contains an `index.md` file and multiple component directories, each with multiple `.astro` pages.
- `~/scripts/` contains TypeScript files to be run in the client browser.
- `~/styles/` contains CSS files to be imported in Astro frontmatter.

The other directories are specific to this project.
These are necessary to present an interactive example and comply with e2e tests.

- `~/components/` contains Astro components needed to interact with the example and visualize its state, alongside reused subcomponents.
- `~/layouts/` contains a single `Layout.astro` file, which should be included in every page.
- `~/shared/` is a modified copy of [`@zag-js/shared`](https://github.com/chakra-ui/zag/tree/v2/shared), which contains example data and control configs.
- `./e2e/` contains Playwright tests, which should be ignored by the agent.

## Adding Examples

Zag's v2 branch contains [examples](https://github.com/chakra-ui/zag/tree/v2/examples) for multiple frontend frameworks.
The project aims to replicate other framework examples with Alpine, but many pages are missing.
The following explains how to add example pages for a fictitious Zag component `@zag-js/example-component`.
Replace `example-component` with a real name, such as `checkbox` or `radio-group`.

Command `pnpm copy-component example-component` copies related files to the given Zag component from a local clone of v2 branch.
The agent's main job is to translate React `.tsx` files from the `next-ts` example into valid `.astro` files.
The agent should only modify `~/pages/example-component/*.astro` and `~/scripts/example-component.ts` when adding an example.
`./e2e/` and `~/styles/` should remain untouched for compatibility with other framework examples.

## Common patterns

A basic usage documentation is available at `~/src/pages/index.md`.
The agent should abide by these general rules when writing Astro templates.
The following are some common patterns while translating and how to handle them.

### Basic

- `~/scripts/*.ts` starts empty. Import the Zag machine, Alpine and `useZagPlugin`. Then register the plugin with a simple name.
- Import `~/styles/example-component.css` in Astro frontmatter.
- If icons are imported from `lucide-react`, replace it with `@lucide/astro`.
- Add a script template with `src` as `~/scripts/example-component.ts` to the Astro page.
- Page content should be wrapped in a `Layout` from `~/layouts/Layout.astro`.
- `Layout` should contain a `div` element with class `pg-body` and `x-data` directive.
- Inside `.pg-body` add `main` with directive `x-example-component`.
- All imports from `@zag-js/shared` such as controls or data should be redirected to `~/shared` and moved to Astro frontmatter.
  - `componentControls` needs to be converted to an object with `getControlDefaults`, also imported from `~/shared`. Then call `JSON.stringify` to pass it as an expression for `x-data`.
  - `x-example-component` needs an expression with id and controls data. Call magic `$id` with the name to get the id. Controls data can be accessed by joining the keys from `componentControls` with a comma. Use string interpolation to pass it to `x-example-component` as its expression.
  - Handling `componentData` is tricky. See [Data](#data)
- Other general React to Astro conversions apply, such as `className` to `class`.

Example snippet:

```ts
import * as component from "@zag-js/example-compenent";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("example-component", component));
```

```astro
---
import Layout from "~/layouts/Layout.astro";
import { componentControls, getControlDefaults } from "~/shared";

import "~/styles/example-component.css";
---

<script src="~/scripts/example-components.ts"></script>

<Layout>
  <div class="pg-body" x-data={JSON.stringify(getControlDefaults(componentControls))}>
    <main
      x-example-component={`{
        id: $id('example-component'),
        ${Object.keys(componentControls).join(",")},
      }`}
    ></main>
  </div>
</Layout>
```

### Templating

- Much markup from React examples can and should be reused.
- Every element should have a one-on-one counterpart.
- Elements with spread part attributes from `api.getSomePartProps()` should have a corresponding `x-example-component:some-part` directive.
- If `api.getSomePartProps` receives arguments, pass those same arguments as the expression for `x-example-component:some-part`.
- API calls should be replaced with magic `$exampleComponent()`.
- When data in Alpine scope needs to be displayed, use `x-text` with string interpolation.
- Keep all HTML tags unless the element is a React component. When you encounter one, look for an Alpine implementation in `~/components/*.astro`; otherwise, skip it and mark it as TODO.
  - `Toolbar` accepts `controls` and `viz` props.
  - Instead of a `label` prop, `StateVisualizer` requires a `name` prop to specify which machine to look for. `modifier` is also optionally accepted. `omit` and `context` props are handled the same.
  - React component `<Portal>` can be replaced with `<template x-teleport="body"><slot /></template>`
- Components declared conditionally should use `<template x-if="condition"><slot /></template>`. For an else clause, use `<template x-if="! condition"><slot /></template>`.

### Collections

When the component uses a collection, declare `x-example-component:collection` on `main` before the initializing directive `x-example-component`.
Its expression should mimic its React counterpart, but commonly the item field should have a magic as value.
The collection data is often too large to be embedded directly in HTML, so import it in the client script and expose it as an Alpine magic with the same name as the data variable.
When using a grid collection, use directive `x-example-component:grid-collection` instead.
For both regular and grid collections, the variable name in Alpine scope is `collection`, and it should be passed to the initializer directive as a prop.

```ts
import { componentData } from "~/shared";

Alpine.magic("componentData", () => componentData);
```

```html
<div x-data>
  <div
    x-example-component:collection="{items: $componentData}"
    x-example-component="{ collection }"
  ></div>
  <div
    x-example-component:grid-collection="{items: $componentData}"
    x-example-component="{ collection }"
  ></div>
</div>
```

### Data

Be aware of whether the data is used only during Astro template generation or required at the client.
The client may need direct access to data when:

- resetting to default after client state changed
- a collection is too large to be embedded in HTML
- data is referenced multiple times

In such cases, import the data in the client script.
Expose the data as custom magic with the same name as the data variable.
Use `x-for` to generate items from Alpine scope.

Unless the client side requires it, data should by default be handled during Astro template generation.
Use for loops or mapping functions to generate items.
Pass item specific values to Alpine expressions through string interpolation.

For example, `~/pages/accordion/basic.astro` imports `accordionData` from `~/shared` in page frontmatter.
Since the data is static, use a for loop in Astro templates to generate items.
`item.id` is passed to Alpine expressions through string interpolation.

Simplified example snippet:

```astro
---
import { accordionData } from "~/shared";
---

<main x-accordion>
  {accordionData.for((item) => (
    <div x-accordion:item={`{value: '${item.id}'}`}></div>
  ))}
</main>
```

In another example, `~/pages/tabs/disabled.astro` adds items dynamically.
Therefore, the list of items must reside in Alpine scope.
In this case, the default `tabsData` is imported in script `~/scripts/tabs.ts` and registered as a magic.
Then the data can be accessed from Alpine expressions.

Simplified example snippet:

```ts
import { tabsData } from "~/shared";

Alpine.magic("tabsData", () => tabsData);
```

```html
<div
  x-data="{
    addedTabs: [],
   get items() {
      return [...$tabsData, ...this.addedTabs];
    },
  }"
>
  <main x-tabs>
    <div x-tabs:list>
      <template x-for="data in items" :key="data.id">
        <button
          x-tabs:trigger="{value: data.id}"
          :data-testid="`${data.id}-tab`"
          x-text="data.label"
        ></button>
      </template>
    </div>
    <button @click="() => addedTabs.push(tab)">Add a tab</button>
  </main>
</div>
```

Finally, `~/pages/avatar/basic.astro` shows a random image from its data.
Again, `avatarData` is imported in script `~/scripts/avatar.ts` and registered as magics.

Simplified example snippet:

```ts
import { avatarData } from "~/shared";

const images = avatarData.full;

Alpine.magic("images", () => images);
Alpine.magic("broken", () => avatarData.broken);
Alpine.magic("getRandomImage", () => () => images[Math.floor(Math.random() * images.length)]);
```

```html
<div x-data="{src: $images[0]}">
  <main x-avatar>
    <img alt="" referrerpolicy="no-referrer" :src="src" x-avatar:image />

    <div class="controls">
      <button @click="src = $getRandomImage()">Change Image</button>
      <button @click="src = $broken">Broken Image</button>
    </div>
  </main>
</div>
```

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
