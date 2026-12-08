import * as progress from "@zag-js/progress";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("progress", progress));
