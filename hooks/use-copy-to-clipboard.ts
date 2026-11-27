import * as React from "react";

/**
 * Copies text to the clipboard. `copied` stays true for `resetAfter` ms so
 * a button can show a "Copied!" state.
 */
export function useCopyToClipboard(resetAfter = 2000) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );

  const copy = React.useCallback(
    async (text: string) => {
      if (!navigator?.clipboard) return false;
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), resetAfter);
        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [resetAfter]
  );

  return { copied, copy };
}
