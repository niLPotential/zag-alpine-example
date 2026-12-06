## Using Zag.js with Alpine.js

```ts
import * as componentName from "@zag-js/component-name";
import Alpine from "alpinejs";

import { useZagPlugn } from "~/lib";

// `component-name` is assumed to be kebab-case
ALpine.plugin(useZagPlugin("component-name", componentName));
```

```html
<!-- `x-data` must be defined prior -->
<div x-data="{ data }">
  <!-- use `component-name` used in plugin as name of Alpine.js directive -->
  <div x-component-name="{ componentProps }">
    <!-- use `part-name` as value to bind `getPartNameProps()` -->
    <div x-component-name:part-name></div>
    <!-- pass partProps as expression when needed -->
    <div x-component-name:another-part-name="{ partProps }"></div>
    <!-- call magic `$partName` to access api methods -->
    <div x-text="$partName().method"></div>
  </div>
</div>
```
