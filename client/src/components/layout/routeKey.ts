/** Routes that share one screen: switching between them swaps content in place, no page transition. */
const SHARED_SCREENS: Record<string, string> = {
  "/login": "auth",
  "/register": "auth",
};

/** The key `AnimatedOutlet` transitions on. Path by default, so query changes don't replay it. */
export function routeTransitionKey(pathname: string): string {
  return SHARED_SCREENS[pathname] ?? pathname;
}
