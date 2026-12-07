import * as listbox from "@zag-js/listbox";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";
import { listboxData, selectData } from "~/shared";

Alpine.magic("listboxData", () => listboxData);
Alpine.magic("selectData", () => selectData);

Alpine.plugin(useZagPlugin("listbox", listbox));
