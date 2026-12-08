// Import routing components, pages, and ProtectedRoute (using .jsx extensions)
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Chat from "./pages/Chat.jsx";
import NotFound from "./pages/NotFound.jsx";

// Define top-level application routes
export default function App() {
  return (
    <Routes>
      {/* Redirect root path to the dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Public login route */}
      <Route path="/login" element={<Login />} />

      {/* Protected dashboard route */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected chat route for a specific document */}
      <Route
        path="/chat/:id"
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        }
      />

      {/* Catch-all 404 route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
