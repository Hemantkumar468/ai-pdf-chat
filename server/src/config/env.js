// List of required environment variables for the server to function safely
const REQUIRED_ENV_VARS = [
  "MONGO_URI",
  "JWT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REDIRECT_URI",
  "CLIENT_URL",
  "GEMINI_API_KEY",
  "AI_MODEL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

// Validate that all required environment variables are set before booting
export function validateEnv() {
  // Collect any variable names that are undefined or empty
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    // Log the exact missing keys and terminate the process
    console.error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
    process.exit(1);
  }
}
