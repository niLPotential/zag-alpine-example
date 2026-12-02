import * as checkbox from "@zag-js/checkbox";
// import { serializeForm } from "@zag-js/dom-query/form";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

// Alpine.magic("serializeForm", () => serializeForm);

Alpine.plugin(useZagPlugin("checkbox", checkbox));
