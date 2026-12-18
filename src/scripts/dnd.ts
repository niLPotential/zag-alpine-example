import * as dnd from "@zag-js/dnd";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

const listItems = [
  { id: "1", label: "Apple", emoji: "🍎" },
  { id: "2", label: "Banana", emoji: "🍌" },
  { id: "3", label: "Cherry", emoji: "🍒" },
  { id: "4", label: "Date", emoji: "🌴" },
  { id: "5", label: "Elderberry", emoji: "🫐" },
];
Alpine.magic("listItems", () => listItems);

const multiItems = [
  { id: "1", label: "Apple" },
  { id: "2", label: "Banana" },
  { id: "3", label: "Cherry" },
  { id: "4", label: "Date" },
  { id: "5", label: "Elderberry" },
  { id: "6", label: "Fig" },
];
Alpine.magic("multiItems", () => multiItems);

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

const fruitsData = [
  { id: "apple", label: "Apple" },
  { id: "banana", label: "Banana" },
  { id: "cherry", label: "Cherry" },
  { id: "date", label: "Date" },
];
Alpine.magic("fruitsData", () => fruitsData);

const veggiesData = [
  { id: "asparagus", label: "Asparagus" },
  { id: "broccoli", label: "Broccoli" },
  { id: "carrot", label: "Carrot" },
];
Alpine.magic("veggiesData", () => veggiesData);

function insertAt<T extends { id: string }>(
  items: T[],
  targetId: string,
  placement: string,
  item: T,
): T[] {
  const idx = items.findIndex((i) => i.id === targetId);
  if (idx === -1) return [...items, item];
  const insertIdx = placement === "after" ? idx + 1 : idx;
  return [...items.slice(0, insertIdx), item, ...items.slice(insertIdx)];
}
Alpine.magic("insertAt", () => insertAt);

Alpine.magic("reorder", () => dnd.reorder);
Alpine.plugin(useZagPlugin("dnd", dnd));
