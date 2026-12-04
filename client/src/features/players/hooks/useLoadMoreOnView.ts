import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onLoadMore` when the returned ref's element scrolls within `margin` of `root` (the
 * scroll box it lives in; the viewport when omitted).
 * Re-arms whenever `enabled` flips back on, so a page that still leaves the sentinel visible
 * loads the next one too.
 */
export function useLoadMoreOnView<T extends Element>(
  onLoadMore: () => void,
  {
    enabled,
    root,
    margin = "600px",
  }: { enabled: boolean; root?: RefObject<Element | null>; margin?: string },
) {
  const ref = useRef<T>(null);
  const callback = useRef(onLoadMore);
  useEffect(() => {
    callback.current = onLoadMore;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current();
      },
      { root: root?.current ?? null, rootMargin: margin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, root, margin]);

  return ref;
}
