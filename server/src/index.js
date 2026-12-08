// Load environment variables from .env at the very top before other imports
import "dotenv/config";

// Validate required environment variables immediately after loading .env
import { validateEnv } from "./config/env.js";
validateEnv();

// Import core Express framework, security, and middleware packages
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

// Import the MongoDB connection helper (using .js extension for ES Modules)
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import documentRoutes from "./routes/document.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { apiLimiter, chatLimiter } from "./middleware/rateLimiter.js";

// Initialize the Express application
const app = express();

// Trust the first proxy (needed on Render/reverse proxies for accurate IP & secure cookies)
app.set("trust proxy", 1);

// Set security-related HTTP response headers
app.use(helmet());

// Enable CORS for the configured client origin (strip any trailing slash) with credentials allowed
app.use(
  cors({
    origin: process.env.CLIENT_URL?.replace(/\/+$/, ""),
    credentials: true,
  })
);

// Parse incoming JSON request bodies with a 1 MB payload limit
app.use(express.json({ limit: "1mb" }));

// Parse cookies attached to incoming client requests
app.use(cookieParser());

// Health check endpoint to verify the server is running
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Apply general rate limiting to all /api routes
app.use("/api", apiLimiter);

// Mount authentication routes before error-handling middlewares
app.use("/api/auth", authRoutes);

// Mount document routes before error-handling middlewares
app.use("/api/documents", documentRoutes);

// Apply stricter rate limiting before chat routes
app.use("/api/chat", chatLimiter);
app.use("/api/chat", chatRoutes);

// Handle unmatched routes (must be registered after all valid routes)
app.use(notFound);

// Global error-handling middleware (must be the very last middleware)
app.use(errorHandler);

// Read the server port from environment variables
const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start listening for HTTP requests
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
