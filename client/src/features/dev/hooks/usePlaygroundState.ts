import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { parsePlayground, serializePlayground, type PlaygroundState } from "../playgroundParams";

/** /dev/cards state, kept in the query string so a view can be linked or scripted. */
export function usePlaygroundState() {
  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parsePlayground(params), [params]);
  const update = useCallback(
    (patch: Partial<PlaygroundState>) =>
      setParams(serializePlayground({ ...parsePlayground(params), ...patch }), { replace: true }),
    [params, setParams],
  );
  return [state, update] as const;
}
