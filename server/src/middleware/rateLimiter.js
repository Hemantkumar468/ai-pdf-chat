// Import express-rate-limit to protect endpoints from abuse
import rateLimit from "express-rate-limit";

// Shared rate-limit exceeded response payload
const rateLimitMessage = {
  success: false,
  message: "Too many requests, try later",
};

// General API rate limiter: 100 requests per 15 minutes per IP
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true, // Return rate limit info in standard RateLimit-* headers
  legacyHeaders: false,
  statusCode: 429,
  message: rateLimitMessage,
});

// Stricter rate limiter for AI chat endpoints: 15 requests per minute per IP
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: rateLimitMessage,
});
