// Import useContext and AuthContext (using .jsx extension)
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

// Custom hook for convenient access to authentication state and actions
export default function useAuth() {
  return useContext(AuthContext);
}
