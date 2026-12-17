import * as splitter from "@zag-js/splitter";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("splitter", splitter));
