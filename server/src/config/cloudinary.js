// Import Cloudinary v2 SDK to store and manage uploaded PDF files
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Export the configured Cloudinary instance
export default cloudinary;
