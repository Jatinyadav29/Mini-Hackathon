import { useAppSelector } from "@/app/hooks";
import { Navigate, Outlet } from "react-router";

/** Layout route: renders the matched child route, or redirects. */
const ProtectedRoute = () => {
  const currentUser = useAppSelector((state) => state.auth.currentUser);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
