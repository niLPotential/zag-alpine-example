import { serializeForm } from "@zag-js/dom-query/form";
import * as pinInput from "@zag-js/pin-input";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("serializeForm", () => serializeForm);

Alpine.plugin(useZagPlugin("pin-input", pinInput));
