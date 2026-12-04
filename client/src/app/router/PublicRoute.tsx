import { Navigate, Outlet, useLocation } from "react-router";
import { useSession } from "@/features/auth/hooks/useSession";
import SessionSplash from "./SessionSplash";

/** Layout route for the auth forms: a signed-in user goes back where they came from, or /draft. */
const PublicRoute = () => {
  const { user, isPending } = useSession();
  const from = (useLocation().state as { from?: string } | null)?.from;

  if (isPending) return <SessionSplash />;
  if (user) return <Navigate to={from ?? "/draft"} replace />;
  return <Outlet />;
};

export default PublicRoute;
