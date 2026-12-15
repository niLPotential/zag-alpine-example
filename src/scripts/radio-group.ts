import { serializeForm } from "@zag-js/dom-query/form";
import * as radio from "@zag-js/radio-group";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("serializeForm", () => serializeForm);

Alpine.plugin(useZagPlugin("radio", radio));
