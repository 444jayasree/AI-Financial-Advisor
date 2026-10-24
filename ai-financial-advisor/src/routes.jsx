import { createBrowserRouter, Navigate } from "react-router-dom";

import BackendTest from "./components/BackendTest";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import Income from "./pages/income/Income";
import Expenses from "./pages/expenses/Expenses";
import Budget from "./pages/budget/Budget";
import Goals from "./pages/goals/Goals";
import ReportsPage from "./pages/reports/Reports";
import AIAdvisor from "./pages/advisor/AIAdvisor";
import Profile from "./pages/profile/Profile";


// ===============================
// Protected Route
// ===============================
function ProtectedRoute({ children }) {

  const loggedInUser = localStorage.getItem("loggedInUser");

  if (!loggedInUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


// ===============================
// Router
// ===============================
const router = createBrowserRouter([

  // ===============================
  // Home → Login
  // ===============================
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },


  // ===============================
  // Public Routes
  // ===============================

  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "/register",
    element: <Register />,
  },


  // ===============================
  // Protected Routes
  // ===============================

  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
  },

  {
    path: "/income",
    element: (
      <ProtectedRoute>
        <Income />
      </ProtectedRoute>
    ),
  },

  {
    path: "/expenses",
    element: (
      <ProtectedRoute>
        <Expenses />
      </ProtectedRoute>
    ),
  },

  {
    path: "/budget",
    element: (
      <ProtectedRoute>
        <Budget />
      </ProtectedRoute>
    ),
  },

  {
    path: "/goals",
    element: (
      <ProtectedRoute>
        <Goals />
      </ProtectedRoute>
    ),
  },

  {
    path: "/reports",
    element: (
      <ProtectedRoute>
        <ReportsPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/advisor",
    element: (
      <ProtectedRoute>
        <AIAdvisor />
      </ProtectedRoute>
    ),
  },

  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    ),
  },


  // ===============================
  // Testing Routes
  // ===============================

  {
    path: "/backend-test",
    element: <BackendTest />,
  },

]);


export default router;