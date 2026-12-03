import * as angleSlider from "@zag-js/angle-slider";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("angle-slider", angleSlider));
