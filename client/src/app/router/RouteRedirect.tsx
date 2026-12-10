import { Navigate, type NavigateProps } from "react-router";
import { useIsPresent } from "motion/react";

/**
 * `<Navigate>` for a route that redirects. `AnimatedOutlet` keeps the old page mounted while it
 * plays its exit, and it re-renders there with the *new* location: a plain `<Navigate>` would
 * fire again from it, to wherever that location points (a loop back to /login with `from` set
 * to /login itself, or /draft instead of the page a sign-in should return to). So redirect only
 * while the page is present.
 */
export default function RouteRedirect(props: NavigateProps) {
  return useIsPresent() ? <Navigate {...props} /> : null;
}
