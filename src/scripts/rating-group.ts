import * as rating from "@zag-js/rating-group";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("rating", rating));
