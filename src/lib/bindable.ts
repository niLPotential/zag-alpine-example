import type { Bindable, BindableParams } from "@zag-js/core";
import { isFunction } from "@zag-js/utils";
import type { Alpine } from "alpinejs";

export function useBindable(Alpine: Alpine) {
  function bindable<T>(props: () => BindableParams<T>): Bindable<T> {
    const initial = props().value ?? props().defaultValue;
    const eq = props().isEqual ?? Object.is;

    const controlled = () => props().value !== undefined;

    const valueRef = Alpine.reactive({ value: controlled() ? props().value : initial });

    return {
      initial,
      ref: valueRef,
      get(): T {
        return (controlled() ? props().value : valueRef.value) as T;
      },
      set(val: T | ((prev: T) => T)) {
        const prev = controlled() ? props().value : valueRef.value;
        const next = isFunction(val) ? val(prev as T) : val;
        if (props().debug) {
          console.log(`[bindable > ${props().debug}] setValue`, { next, prev });
        }
        if (!controlled()) valueRef.value = next;
        if (!eq(next, prev)) {
          props().onChange?.(next, prev);
        }
      },
      invoke(nextValue: T, prevValue: T) {
        props().onChange?.(nextValue, prevValue);
      },
      hash(value: T) {
        return props().hash?.(value) ?? String(value);
      },
    };
  }

  bindable.cleanup = (fn: VoidFunction) => {
    fn;
  };

  bindable.ref = <T>(defaultValue: T) => {
    let value = defaultValue;
    return {
      get: () => value,
      set: (next: T) => {
        value = next;
      },
    };
  };

  return bindable;
}
