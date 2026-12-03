import { useSelector } from "react-redux";
import { Navigate } from "react-router";

const PublicRoutes = ({ children }) => {
  const currentUser = useSelector((state) => state.auth.currentUser);

  if (currentUser) {
    return <Navigate to="/draft" replace />;
  }

  return children;
};

export default PublicRoutes;
