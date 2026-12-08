// Import React hooks for state, lifecycle, and context creation
import { createContext, useState, useEffect } from "react";

// Import configured Axios instance
import api from "../api/axios.js";

// Create and export the authentication context
export const AuthContext = createContext(null);

// Provide authentication state and actions to child components
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if the user has an active session on initial app mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch {
        // Clear user state if unauthenticated or request fails
        setUser(null);
      } finally {
        // Always stop the loading indicator once the check completes
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  // Log the user out on the server and clear local user state
  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
