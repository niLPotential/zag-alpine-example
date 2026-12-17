import * as splitter from "@zag-js/splitter";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("registry", () => splitter.registry);

Alpine.plugin(useZagPlugin("splitter", splitter));
