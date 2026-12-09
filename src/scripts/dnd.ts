import * as dnd from "@zag-js/dnd";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

const listItems = [
  { id: "1", label: "Apple" },
  { id: "2", label: "Banana" },
  { id: "3", label: "Cherry" },
  { id: "4", label: "Date" },
  { id: "5", label: "Elderberry" },
];
Alpine.magic("initialItems", () => listItems);

const gridItems = Array.from({ length: 9 }, (_, i) => ({
  id: String(i + 1),
  label: `Item ${i + 1}`,
  color: [
    "#fecaca",
    "#fed7aa",
    "#fef08a",
    "#bbf7d0",
    "#bfdbfe",
    "#ddd6fe",
    "#fbcfe8",
    "#e5e7eb",
    "#fde68a",
  ][i],
}));
Alpine.magic("gridItems", () => gridItems);

Alpine.magic("reorder", () => dnd.reorder);
Alpine.plugin(useZagPlugin("dnd", dnd));
