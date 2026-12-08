// Import Axios to configure a reusable HTTP client for backend API calls
import axios from "axios";

// Create an Axios instance pointing to the backend API with cookies enabled
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // Send httpOnly JWT cookies on every request
});

// Export the configured Axios instance as default
export default api;
