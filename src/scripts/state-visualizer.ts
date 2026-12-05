import Alpine from "alpinejs";

import { highlightState } from "~/shared";

interface Props {
  name: string;
  modifier?: string;
  omit?: string[];
  context?: string[];
}

const main = document.querySelector("main") as HTMLElement;

Alpine.magic("highlightState", () => ({ name, modifier, omit, context }: Props) => {
  const service = (Alpine.$data(main) as any)[
    "_x_" + name.replaceAll("-", "_") + (modifier ? "_" + modifier : "") + "_service"
  ];

  return highlightState(
    {
      state: service.state.get(),
      event: service.event.current(),
      previousEvent: service.event.previous(),
      context: context
        ? Object.fromEntries(context.map((key) => [key, service.context.get(key)]))
        : undefined,
    },
    omit,
  );
});
