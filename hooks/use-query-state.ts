import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface UseQueryStateOptions<T> {
  defaultValue: T;
  parse?: (value: string) => T;
  serialize?: (value: T) => string;
  history?: "push" | "replace";
  scroll?: boolean;
}

export function useQueryState<T = string>(key: string, options: UseQueryStateOptions<T>) {
  const {
    defaultValue,
    parse = (v: string) => v as unknown as T,
    serialize = (v: T) => String(v),
    history = "replace",
    scroll = false,
  } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const raw = searchParams.get(key);
  const value = raw === null ? defaultValue : parse(raw);

  const latest = React.useRef({ value, defaultValue, serialize });
  React.useEffect(() => {
    latest.current = { value, defaultValue, serialize };
  });

  const setValue = React.useCallback(
    (next: T | null | ((prev: T) => T | null)) => {
      const { value: prev, defaultValue: def, serialize: ser } = latest.current;
      const resolved = next instanceof Function ? next(prev) : next;

      const params = new URLSearchParams(window.location.search);
      if (resolved === null || ser(resolved) === ser(def)) params.delete(key);
      else params.set(key, ser(resolved));

      const qs = params.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      router[history](url, { scroll });
    },
    [key, pathname, router, history, scroll]
  );

  return [value, setValue] as const;
}
