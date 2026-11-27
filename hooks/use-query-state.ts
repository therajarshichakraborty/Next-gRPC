import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface UseQueryStateOptions<T> {
  defaultValue: T;
  parse?: (value: string) => T;
  serialize?: (value: T) => string;
  /** "replace" (default) doesn't add browser history entries. */
  history?: "push" | "replace";
  scroll?: boolean;
}

/**
 * State stored in a URL search param, so filters / pagination / search terms
 * survive reloads and can be shared. Setting the default value (or `null`)
 * removes the param.
 *
 * Components using this must be wrapped in `<Suspense>` (Next.js requirement
 * for `useSearchParams`).
 *
 * @example
 * const [page, setPage] = useQueryState("page", { defaultValue: 1, parse: Number });
 * const [q, setQ] = useQueryState("q", { defaultValue: "" });
 */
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

      // Read from window to avoid clobbering params changed in the same tick.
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
