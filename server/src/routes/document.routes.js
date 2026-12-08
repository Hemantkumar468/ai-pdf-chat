// Import Express Router, document controllers, and middlewares (using .js extensions)
import { Router } from "express";
import {
  uploadDocument,
  getDocuments,
  deleteDocument,
} from "../controllers/document.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPdf } from "../middleware/upload.middleware.js";

// Initialize the document router
const router = Router();

// Require authentication for all document routes
router.use(protect);

// Upload a new PDF document
router.post("/", uploadPdf, uploadDocument);

// List all documents owned by the authenticated user
router.get("/", getDocuments);

// Delete a specific document and its chunks
router.delete("/:id", deleteDocument);

// Export the router as the default export
export default router;
