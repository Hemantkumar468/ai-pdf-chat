// Import Express Router, chat controllers, and protect middleware (using .js extensions)
import { Router } from "express";
import {
  sendMessage,
  getChat,
  clearChat,
} from "../controllers/chat.controller.js";
import { protect } from "../middleware/auth.middleware.js";

// Initialize the chat router
const router = Router();

// Require authentication for all chat routes
router.use(protect);

// Send a question and receive an AI answer for a document
router.post("/:documentId", sendMessage);

// Retrieve chat history for a document
router.get("/:documentId", getChat);

// Clear chat history for a document
router.delete("/:documentId", clearChat);

// Export the router as the default export
export default router;
