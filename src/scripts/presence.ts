import * as presence from "@zag-js/presence";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("presence", presence));
