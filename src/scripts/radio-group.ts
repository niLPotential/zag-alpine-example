import * as radio from "@zag-js/radio-group";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("radio", radio));
