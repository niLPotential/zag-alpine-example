import { isEqual } from "@zag-js/utils";
import type { Alpine } from "alpinejs";

export function useTrack(Alpine: Alpine) {
  return function (deps: any[], effect: VoidFunction) {
    Alpine.watch(
      () => deps.map((d) => d()),
      (current, previous) => {
        let changed = false;
        for (let i = 0; i < current.length; i++) {
          if (!isEqual(previous[i], current[i])) {
            changed = true;
            break;
          }
        }
        if (changed) {
          effect();
        }
      },
    );
  };
}

export function useEffectSync(Alpine: Alpine) {
  return function (reconcile: VoidFunction): VoidFunction {
    const version = Alpine.reactive({ value: 0 });
    Alpine.watch(
      () => version.value,
      () => {
        reconcile();
      },
    );
    return () => {
      version.value++;
    };
  };
}
