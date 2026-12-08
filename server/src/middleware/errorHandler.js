// Import custom operational error class (using .js extension for ES Modules)
import { AppError } from "../utils/AppError.js";

// Catch-all middleware for unmatched routes and forward a 404 AppError
export const notFound = (req, res, next) => {
  // Create a 404 error with the requested URL and pass it to errorHandler
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};

// Global 4-parameter Express error-handling middleware
export const errorHandler = (err, req, res, next) => {
  // Default to the error's status code/message or fallback to 500
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let isOperational = err.isOperational || false;

  // Convert Mongoose invalid ObjectId errors into a 400 Bad Request
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
    isOperational = true;
  }

  // Convert MongoDB duplicate key errors (code 11000) into a 409 Conflict
  if (err.code === 11000) {
    statusCode = 409;
    const field = err.keyValue ? Object.keys(err.keyValue).join(", ") : "field";
    message = `Duplicate value for ${field}`;
    isOperational = true;
  }

  // Convert Mongoose schema validation errors into a 400 Bad Request
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    isOperational = true;
  }

  // Convert invalid JWT errors into a 401 Unauthorized
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
    isOperational = true;
  }

  // Convert expired JWT errors into a 401 Unauthorized
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
    isOperational = true;
  }

  // Hide internal error details for unexpected/non-operational errors
  if (!isOperational) {
    statusCode = 500;
    message = "Something went wrong";
  }

  // Build the standardized JSON error response
  const response = {
    success: false,
    message,
  };

  // Include the stack trace only in development mode for easier debugging
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  // Send the error response with the resolved HTTP status code
  res.status(statusCode).json(response);
};
