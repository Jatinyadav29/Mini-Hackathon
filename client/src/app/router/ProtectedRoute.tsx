import { Outlet, useLocation } from "react-router";
import { useSession } from "@/features/auth/hooks/useSession";
import RouteRedirect from "./RouteRedirect";
import SessionSplash from "./SessionSplash";

/** Layout route: renders the matched child route, or sends a signed-out user to /login. */
const ProtectedRoute = () => {
  const { user, isPending } = useSession();
  const location = useLocation();

  if (isPending) return <SessionSplash />;
  if (!user) {
    // `from` brings them back here after signing in (read by PublicRoute and Google sign-in).
    return (
      <RouteRedirect to="/login" replace state={{ from: location.pathname + location.search }} />
    );
  }
  return <Outlet />;
};

export default ProtectedRoute;
