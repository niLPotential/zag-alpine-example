import * as slider from "@zag-js/slider";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("slider", slider));
