import * as React from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export function useDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delay = 300
) {
  const callbackRef = React.useRef(callback);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const argsRef = React.useRef<TArgs | null>(null);

  React.useEffect(() => {
    callbackRef.current = callback;
  });

  const cancel = React.useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    argsRef.current = null;
  }, []);

  const flush = React.useCallback(() => {
    if (!timerRef.current || !argsRef.current) return;
    const args = argsRef.current;
    cancel();
    callbackRef.current(...args);
  }, [cancel]);

  React.useEffect(() => cancel, [cancel]);

  const run = React.useCallback(
    (...args: TArgs) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      argsRef.current = args;
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        argsRef.current = null;
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  return { run, cancel, flush };
}
