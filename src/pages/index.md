## Using Zag.js with Alpine

Zag component machines can be used with Alpine through plugins.
Each component's browser script registers the machine with the `useZagPlugin` helper.
Then a machine can be initialized and bind its props to DOM through custom `x-*` directives.
To access the API within an Alpine expression, call a custom `$*` magic.

The following explains how to add a fictitious Zag component `@zag-js/example-component`.
Replace `example-component` with a real name, such as `checkbox` or `radio-group`.
Some familiarity with [extending Alpine](https://alpinejs.dev/advanced/extending) is recommended.

### Registering a Zag component

Import a Zag machine and pass it to `useZagPlugin` with a kebab-case name.
Then `useZagPlugin` returns an Alpine plugin to be directly passed to `Alpine.plugin`.

```ts
import * as component from "@zag-js/example-component";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("example-component", component));
```

## Custom directives and magic

The name passed to `useZagPlugin` earlier is used as custom directives.
The custom directives alone do not initialize Alpine, so `x-data` must be defined in some parent.
To run a component instance, first define `x-example-component` with no value and initial props as its expression.
Then bind a DOM element as a component part, by defining `x-example-component:some-part`.
The value of custom directive should be kebab-case of the part's name.
Props can be passed to a part as its expression.

Zag components also provide API methods for programmatic control.
These can be accessed inside Alpine expressions by calling a custom magic.
The name of magic is camelCase of the same component name used when registering as plugin.
Additionally, the magic is a function and must be called to access the API.
The magic also exposes the service of the instance for components which need them.

The following snippet shows a basic example.

```html
<div x-data>
  <div x-example-component="{ initialProps }">
    <div x-example-component:some-part>some part without props</div>
    <div x-example-component:another-part="{ props }">another part with props</div>
    <button @click="$exampleComponent().method">API access through magic</button>
  </div>
</div>
```

## Collections

Some Zag components require a collection to handle its items.
In this example, these are handle by its own directive `x-example-component:collection`.
Its expression is passed to the component's collection function like other custom directives.
Then a `collection` variable is available in its scope, to be passed to the component's initializer as a prop.
It is important that the collection directive is place before the initializer, to define a collection before it is referenced.
When using grid collections, use `x-example-component:grid-collection`, although the variable name is still `collection`.

```html
<div x-data="{items: $items}">
  <div x-listbox:collection="{ items }" x-listbox="{ collection }">Collection</div>
  <div x-listbox:grid-collection="{ items }" x-listbox="{ collection }">Grid Collection</div>
</div>
```

## Nesting components

Internally, initializing a component with `x-example-component` adds the machine instance's service and api to the element's data scope.
And parts and magic access them through calling `Alpine.$data(el)`.
Therefore each part or magic will refer to the first instance through Alpine's scope.

To use nested components explicitly, modifiers can be specified.
The modifier is appended to the internal variable name of service and api.
Then part directives with the same modifier will refer to the corresponding instance.
For magics, pass the modifier to the magic function.

```html
<div x-data>
  <div x-example-component.parent="{}">
    <div x-example-component:some-part.parent>some part of parent instance</div>

    <div x-component.child="{}">
      <div x-example-component:some-part.child>some part of child instance</div>
      <div x-example-component:another-part.parent>
        another part of parent instance inside child element
      </div>
      <button @click="$exampleComponent('parent').method">
        parent API access inside child element
      </button>
      <button @click="$exampleComponent('child').method">child API access through magic</button>
    </div>
  </div>
```

## Single element bound to multiple instances

When using multiple components, a single element may be bound as a part of different instances.
In this case, duplicate attributes will be overwritten in the order a component is declared to Alpine as plugin,
not the placement order of directives in the element.
This quirk may have effect when Zag internally refers to DOM elements with id or attributes.

For example, `/tabs/reorder` uses `dnd` and `tabs` components.
Since a tabs trigger refers to sibling triggers by id, the id from tabs should be preserved.
Therefore, the client script for tabs is imported after dnd to achieve this behavior.
