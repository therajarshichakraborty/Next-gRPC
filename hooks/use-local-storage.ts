import * as React from "react";

const LOCAL_EVENT = "local-storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LOCAL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCAL_EVENT, onChange);
  };
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const raw = React.useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null
  );

  const [fallback] = React.useState(initialValue);

  const value = React.useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const valueRef = React.useRef(value);
  React.useEffect(() => {
    valueRef.current = value;
  });

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = next instanceof Function ? next(valueRef.current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {}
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
