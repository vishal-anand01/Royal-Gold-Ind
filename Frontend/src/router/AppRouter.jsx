// src/router/AppRouter.jsx
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import Login from "../pages/Login";
import Signup from "../pages/Signup";
import ForgotPassword from "../pages/ForgotPassword";

import PublicLayout from "../layouts/PublicLayout";
import DashboardRoutes from "./DashboardRoutes";

const AppRouter = () => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  let role = null;

  const isTokenValid = () => {
    if (!token) return false;
    try {
      const decoded = jwtDecode(token);
      role = decoded.role;
      return decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  const valid = isTokenValid();
  const path = location.pathname;

  // PUBLIC PAGES (supports /signup?ref=XYZ)
  const isPublicPage =
    path === "/" ||
    path === "/login" ||
    path.startsWith("/signup") ||
    path.startsWith("/forgot-password");

  // Logged user should NOT enter public pages
  if (token && valid && isPublicPage) {
    return (
      <Navigate
        to={role === "admin" ? "/admin/dashboard" : "/dashboard"}
        replace
      />
    );
  }

  // Remove expired token (BUT DO NOT REDIRECT)
  if (token && !valid) localStorage.removeItem("token");

  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Default → Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route
        path="/admin/*"
        element={
          token && valid && role === "admin" ? (
            <DashboardRoutes role="admin" />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* USER ROUTES */}
      <Route
        path="/dashboard/*"
        element={
          token && valid && role === "user" ? (
            <DashboardRoutes role="user" />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRouter;
