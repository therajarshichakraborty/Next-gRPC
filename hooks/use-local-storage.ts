import * as React from "react";

const LOCAL_EVENT = "local-storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(LOCAL_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCAL_EVENT, onChange);
  };
}

/**
 * `useState` persisted to localStorage, synced across components and tabs.
 * SSR-safe: renders `initialValue` on the server and during hydration.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const raw = React.useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null
  );

  const value = React.useMemo<T>(() => {
    if (raw === null) return initialValue;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return initialValue;
    }
    // initialValue is intentionally not a dependency: it's only a fallback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const valueRef = React.useRef(value);
  React.useEffect(() => {
    valueRef.current = value;
  });

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = next instanceof Function ? next(valueRef.current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Quota exceeded or storage disabled — ignore.
      }
      window.dispatchEvent(new Event(LOCAL_EVENT));
    },
    [key]
  );

  const remove = React.useCallback(() => {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new Event(LOCAL_EVENT));
  }, [key]);

  return [value, setValue, remove] as const;
}
