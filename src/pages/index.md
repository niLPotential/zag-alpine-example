## Using Zag.js with Alpine

Zag component machines can be used with Alpine through plugins.
Each component's browser script registers the machine with the `useZagPlugin` helper.
Then a machine can be initialized and bind its props to dom through `x-component-name` directives.
To access the API within an Alpine expression, call `$componentName` magic.

### Registering a Zag component

Import a Zag machine and pass it to `useZagPlugin` with a kebab-case name.
Then `useZagPlugin` returns an Alpine plugin to be directly passed to `Alpine.plugin`.

```ts
import * as component from "@zag-js/component-name";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("component-name", component));
```

## Custom directives and magic

The name passed to `useZagPlugin` earlier is used as custom directives.
The custom directives alone do not initialzie Alpine, so `x-data` must be defined in some parent.
To run a component instance, first define `x-component-name` with no value and initial props as its expression.
Then to bind a DOM element as a component part, define `x-component-name:some-part`.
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
  <div x-component-name="{ initialProps }">
    <div x-component-name:some-part>some part without props</div>
    <div x-component-name:another-part="{ props }">another part with props</div>
    <button @click="$componentName().method">API access through magic</button>
  </div>
</div>
```

## Nesting components

Internally, initializing a component with `x-component-name` adds the machine instance's service and api to the element's data scope.
And parts and magic access them through calling `Alpine.$data(el)`.
Therefore each part or magic will refer to the first instance through Alpine's scope.

To use nested components explicitly, modifiers can be specified.
The modifier is appended to the internal variable name of service and api.
Then part directives with the same modifier will refer to the corresponding instance.
For magics, pass the modifier to the magic function.

```html
<div x-data>
  <div x-component-name.parent="{}">
    <div x-component-name:some-part.parent>some part of parent instance</div>

    <div x-component.child="{}">
      <div x-component-name:some-part.child>some part of child instance</div>
      <div x-component-name:another-part.parent>
        another part of parent instance inside child element
      </div>
      <button @click="$componentName('parent').method">
        parent API access inside child element
      </button>
      <button @click="$componentName('child').method">child API access through magic</button>
    </div>
  </div>
```

## Multiple parts bound to same element
