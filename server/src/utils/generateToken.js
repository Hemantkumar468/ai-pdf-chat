// Import jsonwebtoken to sign authentication tokens
import jwt from "jsonwebtoken";

// Generate a signed JWT containing the user's database ID
export const generateToken = (userId) => {
  const rawExpiresIn = process.env.JWT_EXPIRES_IN?.trim();
  // If someone sets a bare number (e.g. "7"), treat it as days instead of milliseconds
  const expiresIn = rawExpiresIn
    ? /^\d+$/.test(rawExpiresIn)
      ? `${rawExpiresIn}d`
      : rawExpiresIn
    : "7d";

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn,
  });
};
