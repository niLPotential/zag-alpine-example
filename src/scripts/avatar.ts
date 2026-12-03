import * as avatar from "@zag-js/avatar";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";
import { avatarData } from "~/shared";

const images = avatarData.full;

Alpine.magic("images", () => images);
Alpine.magic("broken", () => avatarData.broken);
Alpine.magic("getRandomImage", () => () => images[Math.floor(Math.random() * images.length)]);

Alpine.plugin(useZagPlugin("avatar", avatar));
