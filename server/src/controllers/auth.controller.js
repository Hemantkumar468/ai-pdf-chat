// Import User model, OAuth service, and utilities (using .js extensions)
import { User } from "../models/User.js";
import {
  getGoogleAuthUrl,
  getGoogleUser,
} from "../services/googleOAuth.service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";

// Shared cookie configuration for issuing and clearing the JWT auth cookie
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  secure: isProduction, // HTTPS only in production
  sameSite: isProduction ? "none" : "lax", // Allow cross-site cookie between Vercel & Render in production
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
};

// Redirect the client to Google's OAuth 2.0 consent page
export const googleLogin = asyncHandler(async (req, res) => {
  const authUrl = getGoogleAuthUrl();
  res.redirect(authUrl);
});

// Handle Google's OAuth callback, upsert user, issue JWT cookie, and redirect to dashboard
export const googleCallback = asyncHandler(async (req, res) => {
  const { code } = req.query;

  // Reject the callback if Google did not return an authorization code
  if (!code) {
    throw new AppError("Authorization code is missing", 400);
  }

  // Fetch the authenticated user's profile from Google
  const googleUser = await getGoogleUser(code);

  // Look up an existing user by email
  let user = await User.findOne({ email: googleUser.email });

  if (user) {
    // Update Google ID and avatar in case they changed or were missing
    user.googleId = googleUser.googleId;
    user.avatar = googleUser.avatar;
    await user.save();
  } else {
    // Create a new user record if this is their first login
    user = await User.create(googleUser);
  }

  // Sign a JWT for the authenticated user
  const token = generateToken(user._id);

  // Store the JWT in an httpOnly cookie using the shared production-aware options
  res.cookie("token", token, cookieOptions);

  // Redirect the user to the frontend dashboard
  res.redirect(`${process.env.CLIENT_URL}/dashboard`);
});

// Return the currently authenticated user attached by protect middleware
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// Clear the authentication cookie using matching options (excluding maxAge)
export const logout = asyncHandler(async (req, res) => {
  const { maxAge, ...clearCookieOptions } = cookieOptions;
  res.clearCookie("token", clearCookieOptions);

  res.status(200).json({
    success: true,
  });
});
