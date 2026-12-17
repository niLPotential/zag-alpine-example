import { createCookieStorage } from "@zag-js/dom-query/storage";
import * as splitter from "@zag-js/splitter";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("registry", () => splitter.registry);

const layouts = createCookieStorage<Record<string, number[]>>({
  key: "splitter-layouts",
  defaultValue: {},
});
Alpine.data("layouts", () => ({
  showInspector: true,
  get panels() {
    return [
      { id: "nav", minSize: 20 },
      { id: "content", minSize: 30 },
      this.showInspector && { id: "inspector", minSize: 20 },
    ].filter(Boolean) as splitter.PanelData[];
  },
  get layout() {
    return splitter.layout(this.panels);
  },
  layouts,
  saved: layouts.get(),
  unsubscribe: () => {},
  init() {
    this.unsubscribe = layouts.subscribe(() => {
      this.saved = layouts.get();
    });
  },
  destroy() {
    this.unsubscribe?.();
  },
}));

Alpine.plugin(useZagPlugin("splitter", splitter));
