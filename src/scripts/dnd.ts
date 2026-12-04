import * as dnd from "@zag-js/dnd";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("reorder", () => dnd.reorder);
Alpine.plugin(useZagPlugin("dnd", dnd));
