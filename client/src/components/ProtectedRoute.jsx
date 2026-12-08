// Import Navigate for redirecting unauthenticated users and useAuth hook
import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

// Wrapper component that restricts access to authenticated users only
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Show a loading indicator while the initial auth check is in progress
  if (loading) {
    return <div className="centered-page">Loading...</div>;
  }

  // Redirect to the login page if no user is authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Render the protected route content when authenticated
  return children;
}
