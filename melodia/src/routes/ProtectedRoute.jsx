// ============================================================
// src/routes/ProtectedRoute.js
// Redirects unauthenticated users to login
// ============================================================
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAuthenticated, selectAuth } from "../features/auth/slice";

const ProtectedRoute = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { sessionRestored } = useSelector(selectAuth);
  const location = useLocation();

  // Wait for session restore before deciding
  if (!sessionRestored) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
