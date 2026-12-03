import { useAppSelector } from "@/app/hooks";
import type { ReactNode } from "react";
import { Navigate } from "react-router";

interface PublicRoutesProps {
  children: ReactNode;
}

const PublicRoutes = ({ children }: PublicRoutesProps) => {
  const currentUser = useAppSelector((state) => state.auth.currentUser);

  if (currentUser) {
    return <Navigate to="/draft" replace />;
  }

  return children;
};

export default PublicRoutes;
