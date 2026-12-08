import * as listbox from "@zag-js/listbox";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";
import { groupedData, listboxData, selectData } from "~/shared";

const items = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Solid", value: "solid" },
];

Alpine.magic("items", () => items);
Alpine.magic("groupedData", () => groupedData);
Alpine.magic("listboxData", () => listboxData);
Alpine.magic("selectData", () => selectData);

Alpine.plugin(useZagPlugin("listbox", listbox));
