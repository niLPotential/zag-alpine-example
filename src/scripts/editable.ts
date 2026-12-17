import * as editable from "@zag-js/editable";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

const initialPeople = [
  { id: "1", name: "Ada Lovelace", role: "Engineering" },
  { id: "2", name: "Grace Hopper", role: "Platform" },
  { id: "3", name: "Alan Turing", role: "Research" },
];
Alpine.magic("initialPeople", () => initialPeople);

Alpine.plugin(useZagPlugin("editable", editable));
