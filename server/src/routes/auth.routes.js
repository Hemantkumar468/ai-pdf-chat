// Import Express Router, auth controllers, and protect middleware (using .js extensions)
import { Router } from "express";
import {
  googleLogin,
  googleCallback,
  getMe,
  logout,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";

// Initialize the authentication router
const router = Router();

// Initiate Google OAuth 2.0 login
router.get("/google", googleLogin);

// Handle Google OAuth 2.0 callback
router.get("/google/callback", googleCallback);

// Get the currently authenticated user's profile
router.get("/me", protect, getMe);

// Log out the user by clearing the auth cookie
router.post("/logout", logout);

// Export the router as the default export
export default router;
