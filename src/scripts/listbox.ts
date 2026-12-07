import * as listbox from "@zag-js/listbox";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("listbox", listbox));
