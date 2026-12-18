import type {
  ActionsOrFn,
  BindableContext,
  BindableRefs,
  ChooseFn,
  ComputedFn,
  EffectRecord,
  EffectsOrFn,
  GuardFn,
  Machine,
  MachineSchema,
  Params,
  PropFn,
  Service,
  Scope,
  Transition,
} from "@zag-js/core";
import {
  createReplaceTracker,
  createScope,
  findTransition,
  getExitEnterStates,
  hasTag,
  INIT_STATE,
  isWatchEffect,
  MachineStatus,
  matchesState,
  resolveStateValue,
  watchEffect,
} from "@zag-js/core";
import { compact, ensure, isEqual, isFunction, isString, noop, toArray, warn } from "@zag-js/utils";
import type { Alpine } from "alpinejs";

import { useBindable } from "./bindable";
import { useRefs } from "./refs";
import { useTrack, useEffectSync } from "./track";

export function useMachine<T extends MachineSchema>(
  machine: Machine<T>,
  evaluateProps: (callback: (value: Partial<T["props"]>) => void) => void,
  Alpine: Alpine,
): { service: Service<T>; init: VoidFunction; destroy: VoidFunction } {
  const bindable = useBindable(Alpine);
  const track = useTrack(Alpine);
  const effectSync = useEffectSync(Alpine);

  const scopeRef = Alpine.reactive({ value: {} as Scope });
  Alpine.effect(() => {
    evaluateProps((props) => {
      const { id, ids, getRootNode } = props as any;
      scopeRef.value = createScope({ id, ids, getRootNode });
    });
  });

  const debug = (...args: any[]) => {
    if (machine.debug) console.log(...args);
  };

  const propsRef = Alpine.reactive({ value: {} as T["props"] });
  const updateProps = (props: Partial<T["props"]>) => {
    propsRef.value =
      machine.props?.({
        props: compact(props),
        scope: scopeRef.value,
      }) ?? props;
  };
  // Alpine.watch does not initialize value
  evaluateProps(updateProps);
  Alpine.watch(() => {
    let props: Partial<T["props"]> = {};
    evaluateProps((value) => {
      props = value;
    });
    return props;
  }, updateProps);

  const prop: PropFn<T> = (key: any) => propsRef.value?.[key];

  const context = machine.context?.({
    prop,
    bindable,
    get scope() {
      return scopeRef.value;
    },
    flush,
    getContext() {
      return ctx;
    },
    getComputed() {
      return computed;
    },
    getRefs() {
      return refs;
    },
    getEvent() {
      return getEvent();
    },
  });

  const ctx: BindableContext<T> = {
    get(key) {
      return context?.[key].get() as T["context"][typeof key];
    },
    set(key, value) {
      context?.[key].set(value);
    },
    initial(key) {
      return context?.[key].initial as T["context"][typeof key];
    },
    hash(key) {
      const current = context?.[key].get() as T["context"][typeof key];
      return context?.[key].hash(current) as string;
    },
  };

  const effects = new Map<number, EffectRecord>();
  let effectId = 0;

  let notify: VoidFunction = noop;
  let transitionRef: Transition<T> | null = null;

  let previousEvent: T["event"] = { type: "" };
  const eventRef = Alpine.reactive({ value: {} as T["event"] });

  const getEvent = () => ({
    ...eventRef.value,
    current() {
      return eventRef.value!;
    },
    previous() {
      return previousEvent!;
    },
  });

  const getState = () => ({
    ...state,
    matches: (...values: T["state"][]) => values.some((value) => matchesState(state.get(), value!)),
    hasTag: (tag: T["tag"]) => hasTag(machine, state.get(), tag),
  });

  const refs: BindableRefs<T> = useRefs(machine.refs?.({ prop, context: ctx }) ?? {});

  const getParams = () =>
    ({
      state: getState(),
      context: ctx,
      event: getEvent(),
      prop,
      send,
      action,
      guard,
      track,
      refs,
      computed,
      flush,
      get scope() {
        return scopeRef.value;
      },
      choose,
    }) as Params<T>;

  const action = (keys: ActionsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(getParams()) : keys;
    if (!strs) return;

    const fns = strs.map((s) => {
      const fn = machine.implementations?.actions?.[s];
      if (!fn) warn(`[zag-js] No implementation found for action "${JSON.stringify(s)}"`);
      return fn;
    });

    for (const fn of fns) {
      fn?.(getParams());
    }
  };

  const guard = (str: T["guard"] | GuardFn<T>) => {
    if (isFunction(str)) return str(getParams());

    const fn = machine.implementations?.guards?.[str];
    if (!fn) warn(`[zag-js] No implementation found for guard "${JSON.stringify(str)}"`);

    return fn?.(getParams());
  };

  const startEffects = (path: string, keys: EffectsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(getParams()) : keys;
    if (!strs) return;

    for (const name of strs) {
      const fn = machine.implementations?.effects?.[name];
      if (!fn) {
        warn(`[zag-js] No implementation founc for effect "${JSON.stringify(name)}"`);
        continue;
      }

      const result = fn({ ...getParams(), watchEffect });

      const id = ++effectId;
      const record: EffectRecord = { id, path, cleanup: undefined };

      if (isWatchEffect(result)) {
        record.deps = result.deps;
        record.setup = result.setup;
        const cleanup = result.setup();
        record.cleanup = isFunction(cleanup) ? cleanup : undefined;
        record.values = result.deps.map((d) => d());
      } else if (isFunction(result)) {
        record.cleanup = result;
      }

      effects.set(id, record);
    }

    notify();
  };

  const stopEffects = (path: string) => {
    for (const [id, record] of effects) {
      if (record.path !== path) continue;
      record.cleanup?.("exit");
      effects.delete(id);
    }
    notify();
  };

  const reconcileEffects = () => {
    if (status !== MachineStatus.Started) return;

    let stale: EffectRecord[] | undefined;

    for (const record of effects.values()) {
      const deps = record.deps;
      if (!deps) continue;
      const next = deps.map((d) => d());
      if (!next.some((value, index) => !isEqual(record.values![index], value))) continue;
      record.values = next;
      if (record.pending) continue;
      record.pending = true;
      (stale ??= []).push(record);
    }
    if (!stale) return;

    queueMicrotask(() => {
      for (const record of stale) {
        record.pending = false;
        if (!effects.has(record.id)) continue;
        record.cleanup?.("restart");
        const cleanup = record.setup!();
        record.cleanup = isFunction(cleanup) ? cleanup : undefined;
      }
    });
  };

  const choose: ChooseFn<T> = (transitions) =>
    toArray(transitions).find((t) => {
      let result = !t.guard;
      if (isString(t.guard)) result = !!guard(t.guard);
      else if (isFunction(t.guard)) result = t.guard(getParams());
      return result;
    });

  const computed: ComputedFn<T> = (key) => {
    ensure(machine.computed, () => `[zag-js] No computed object found on machine`);
    return machine.computed[key]({
      context: ctx,
      event: getEvent(),
      prop,
      refs,
      get scope() {
        return scopeRef.value;
      },
      computed,
    });
  };

  const state = bindable(() => ({
    defaultValue: resolveStateValue(machine, machine.initialState({ prop })),
    onChange(nextState, prevState) {
      const { exiting, entering } = getExitEnterStates(
        machine,
        prevState,
        nextState,
        transitionRef?.reenter,
      );

      exiting.forEach((item) => {
        stopEffects(item.path);
      });

      exiting.forEach((item) => {
        action(item.state?.exit);
      });

      action(transitionRef?.actions);

      entering.forEach((item) => {
        startEffects(item.path, item.state?.effects);
      });

      if (prevState === INIT_STATE) {
        action(machine.entry);
        startEffects(INIT_STATE, machine.effects);
      }

      entering.forEach((item) => {
        action(item.state?.entry);
      });
    },
  }));

  let status = MachineStatus.NotStarted;
  const replaceTracker = createReplaceTracker();

  const send = (event: any) => {
    const key = event.replaces;
    if (!key) return processEvent(event);
    const token = replaceTracker.claim(key);
    queueMicrotask(() => {
      if (replaceTracker.isReplaced(key, token)) return;
      processEvent(event);
    });
  };

  const processEvent = (event: any) => {
    if (status !== MachineStatus.Started) return;

    previousEvent = eventRef.value;
    eventRef.value = event;

    const currentState = state.get();

    const { transitions, source } = findTransition(machine, currentState, event.type);
    const selectedTransition = choose(transitions);
    if (!selectedTransition) return;

    transitionRef = selectedTransition;
    const target = resolveStateValue(machine, selectedTransition.target ?? currentState, source);

    debug(
      "transition",
      event.type,
      selectedTransition.target || currentState,
      `(${selectedTransition.actions})`,
    );

    const changed = target !== currentState;
    if (changed) {
      state.set(target);
    } else if (selectedTransition.reenter) {
      state.invoke(currentState, currentState);
    } else {
      action(selectedTransition.actions);
    }
  };

  machine.watch?.(getParams());

  notify = effectSync(reconcileEffects);

  return {
    service: {
      state: getState(),
      send,
      context: ctx,
      prop,
      get scope() {
        return scopeRef.value;
      },
      refs,
      computed,
      event: getEvent(),
      getStatus: () => status,
    },
    init() {
      queueMicrotask(() => {
        const started = status === MachineStatus.Started;
        status = MachineStatus.Started;
        debug(started ? "rehydrating..." : "initializing...");

        state.invoke(state.initial, INIT_STATE);
      });
    },
    destroy() {
      status = MachineStatus.Stopped;
      debug("unmounting...");
      effects.values().forEach((record) => record.cleanup?.("exit"));
      effects.clear();
      transitionRef = null;
      action(machine.exit);
    },
  };
}

function flush(fn: VoidFunction) {
  fn();
}
