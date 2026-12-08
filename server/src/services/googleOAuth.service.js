// Import AppError for standardized error handling (using .js extension)
import { AppError } from "../utils/AppError.js";

// Build the Google OAuth 2.0 authorization URL for user consent
export const getGoogleAuthUrl = () => {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
  });

  // Return the complete Google OAuth consent screen URL
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

// Exchange the authorization code for tokens and fetch the Google user's profile
export const getGoogleUser = async (code) => {
  // Exchange the authorization code for an access token via Google's token endpoint
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });

  // Fail early if Google's token endpoint returned an HTTP error
  if (!tokenResponse.ok) {
    throw new AppError("Failed to exchange Google authorization code", 401);
  }

  const tokenData = await tokenResponse.json();

  // Ensure an access token is present in the response
  if (!tokenData.access_token) {
    throw new AppError("Google access token missing from response", 401);
  }

  // Fetch the user's profile info using the access token
  const userResponse = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    }
  );

  // Fail if fetching user profile information fails
  if (!userResponse.ok) {
    throw new AppError("Failed to fetch Google user profile", 401);
  }

  const profile = await userResponse.json();

  // Return normalized user fields matching our User model
  return {
    googleId: profile.sub,
    name: profile.name,
    email: profile.email,
    avatar: profile.picture,
  };
};
