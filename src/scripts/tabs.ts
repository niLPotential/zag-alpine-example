import * as tabs from "@zag-js/tabs";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";
import { tabsData } from "~/shared";

Alpine.magic("tabsData", () => tabsData);

Alpine.plugin(useZagPlugin("tabs", tabs));
