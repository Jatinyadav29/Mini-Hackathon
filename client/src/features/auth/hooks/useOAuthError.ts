import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { oauthErrorMessage } from "../oauth";

/**
 * The error a failed Google sign-in came back with (`?oauth_error=`). Read once, then dropped
 * from the address, so a reload or a copied link doesn't show it again. The location state
 * (`from`) is kept.
 */
export function useOAuthError() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const [message] = useState(() => oauthErrorMessage(params.get("oauth_error")));

  useEffect(() => {
    if (!params.has("oauth_error")) return;
    setParams(
      (current) => {
        current.delete("oauth_error");
        return current;
      },
      { replace: true, state },
    );
  }, [params, setParams, state]);

  return message;
}
