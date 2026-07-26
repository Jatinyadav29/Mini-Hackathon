import React from "react";
import { Routes, Route } from "react-router";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Draft from "../pages/Draft";
import Collection from "../pages/Collection";
import SquadViewer from "../pages/SquadViewer";
import About from "../pages/About";
import NotFound from "../pages/NotFound";
import ProtectedRoutes from "./ProtectedRoutes";
import PublicRoutes from "./PublicRoutes";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={
          <PublicRoutes>
            <Login />
          </PublicRoutes>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoutes>
            <Register />
          </PublicRoutes>
        }
      />

      <Route
        path="/draft"
        element={
          <ProtectedRoutes>
            <Draft />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/collection"
        element={
          <ProtectedRoutes>
            <Collection />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/squad/:squadId"
        element={
          <ProtectedRoutes>
            <SquadViewer />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/about"
        element={
          <ProtectedRoutes>
            <About />
          </ProtectedRoutes>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
