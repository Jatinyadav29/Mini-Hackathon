import { Navigate, Outlet, useLocation } from "react-router";
import { useIsPresent } from "motion/react";
import { useSession } from "@/features/auth/hooks/useSession";
import SessionSplash from "./SessionSplash";

/** Layout route: renders the matched child route, or sends a signed-out user to /login. */
const ProtectedRoute = () => {
  const { user, isPending } = useSession();
  const location = useLocation();
  // False while this page plays its exit (AnimatedOutlet). It still renders then, but with the
  // new location: redirecting from there would loop, with `from` set to /login itself.
  const isPresent = useIsPresent();

  if (isPending) return <SessionSplash />;
  if (!user) {
    if (!isPresent) return null;
    // `from` brings them back here after signing in (read by PublicRoute and Google sign-in).
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
