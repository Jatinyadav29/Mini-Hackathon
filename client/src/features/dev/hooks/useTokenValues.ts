import { useState } from "react";

/**
 * Reads the computed value of CSS custom properties on :root once, on mount.
 * Tokens don't change at runtime (dark only), so no subscription is needed.
 */
export function useTokenValues(names: readonly string[]): Record<string, string> {
  const [values] = useState(() => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
    );
  });
  return values;
}
