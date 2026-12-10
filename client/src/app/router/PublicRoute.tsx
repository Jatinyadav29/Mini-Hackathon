import { Outlet, useLocation } from "react-router";
import { fromState } from "@/features/auth/authForm";
import { useSession } from "@/features/auth/hooks/useSession";
import RouteRedirect from "./RouteRedirect";
import SessionSplash from "./SessionSplash";

/** Layout route for the auth forms: a signed-in user goes back where they came from, or /draft. */
const PublicRoute = () => {
  const { user, isPending } = useSession();
  const from = fromState(useLocation().state)?.from;

  if (isPending) return <SessionSplash />;
  if (user) return <RouteRedirect to={from ?? "/draft"} replace />;
  return <Outlet />;
};

export default PublicRoute;
