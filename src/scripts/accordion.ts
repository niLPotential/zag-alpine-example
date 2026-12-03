import * as accordion from "@zag-js/accordion";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("accordion", accordion));
