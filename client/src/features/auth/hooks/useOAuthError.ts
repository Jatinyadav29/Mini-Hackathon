import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { oauthErrorMessage } from "../oauth";

/**
 * The error a failed Google sign-in came back with (`?oauth_error=`). Read once, then dropped
 * from the address, so a reload or a copied link doesn't show it again.
 */
export function useOAuthError() {
  const [params, setParams] = useSearchParams();
  const [message] = useState(() => oauthErrorMessage(params.get("oauth_error")));

  useEffect(() => {
    if (!params.has("oauth_error")) return;
    setParams(
      (current) => {
        current.delete("oauth_error");
        return current;
      },
      { replace: true, state: window.history.state?.usr },
    );
  }, [params, setParams]);

  return message;
}
