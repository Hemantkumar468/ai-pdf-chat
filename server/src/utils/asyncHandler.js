// Wraps async route handlers/controllers so rejected promises are forwarded to Express next()
export const asyncHandler = (fn) => {
  // Return a standard Express middleware function
  return (req, res, next) => {
    // Resolve the handler's return value and pass any error to Express error middleware
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
