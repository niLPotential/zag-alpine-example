import * as passwordInput from "@zag-js/password-input";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.plugin(useZagPlugin("password-input", passwordInput));
