// Custom error class for operational (expected) HTTP errors
export class AppError extends Error {
  // Accept a human-readable message and an HTTP status code
  constructor(message, statusCode) {
    // Call the parent Error constructor with the message
    super(message);

    // Store the HTTP status code on the error instance
    this.statusCode = statusCode;

    // Mark this error as operational so the error handler knows it is safe to expose
    this.isOperational = true;

    // Capture the stack trace while excluding the constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
