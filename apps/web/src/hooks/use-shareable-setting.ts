import { useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { type SettingValue, parseSetting } from '@/libs/domain/setting-query';

/*
 * Settings of the open tool that differ from their defaults, keyed by query
 * parameter. Kept outside React so the shell's share button can read what the
 * workspace below it registered.
 */
const active = new Map<string, string>();
const listeners = new Set<() => void>();
let snapshot = '';

const publish = () => {
  snapshot = new URLSearchParams([...active].sort(([a], [b]) => a.localeCompare(b))).toString();
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Query string (without `?`) describing the current tool's settings. */
export const useSettingsQuery = () => useSyncExternalStore(subscribe, () => snapshot);

/**
 * `useState` for a tool *setting* (format, mode, count…) that a shared link can
 * restore. Never use it for input, keys or secrets: those must not reach a URL.
 * `isValid` guards against hand-edited links and must accept `initial`.
 */
export const useShareableSetting = <Value extends SettingValue>(
  key: string,
  initial: Value,
  isValid: (value: Value) => boolean,
) => {
  const search = useRouterState({ select: (state) => state.location.searchStr });
  const [value, setValue] = useState<Value>(() =>
    parseSetting(new URLSearchParams(search).get(key), initial, isValid),
  );

  useEffect(() => {
    if (value === initial) active.delete(key);
    else active.set(key, String(value));
    publish();
  }, [initial, key, value]);
  useEffect(
    () => () => {
      active.delete(key);
      publish();
    },
    [key],
  );

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, reset] as const;
};
