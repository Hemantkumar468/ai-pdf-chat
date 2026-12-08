// Import jsonwebtoken, User model, and error/async utilities (using .js extensions)
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Middleware to protect private routes using the JWT stored in cookies
export const protect = asyncHandler(async (req, res, next) => {
  // Read the JWT from the "token" cookie
  const token = req.cookies?.token;

  // Reject the request if no token is present
  if (!token) {
    throw new AppError("Not authorized, token missing", 401);
  }

  // Verify the JWT signature and decode the payload
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Load the user from MongoDB, excluding internal version key
  const user = await User.findById(decoded.id).select("-__v");

  // Reject if the user no longer exists in the database
  if (!user) {
    throw new AppError("Not authorized, user not found", 401);
  }

  // Attach the authenticated user to the request object
  req.user = user;

  // Proceed to the next middleware or route handler
  next();
});
