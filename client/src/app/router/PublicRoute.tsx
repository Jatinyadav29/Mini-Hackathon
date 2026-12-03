import { useAppSelector } from "@/app/hooks";
import { Navigate, Outlet } from "react-router";

/** Layout route: renders the matched child route, or redirects. */
const PublicRoute = () => {
  const currentUser = useAppSelector((state) => state.auth.currentUser);

  if (currentUser) {
    return <Navigate to="/draft" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
