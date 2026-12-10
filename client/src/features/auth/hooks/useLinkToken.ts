import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { linkToken } from "../authForm";

/**
 * The token from an emailed link, read once. The query is then dropped from the address bar, so
 * the token doesn't linger in history, screenshots or a copied URL.
 */
export function useLinkToken(): string | null {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [token] = useState(() => linkToken(search));

  useEffect(() => {
    if (search) navigate(pathname, { replace: true });
  }, [pathname, search, navigate]);

  return token;
}
