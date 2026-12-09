// Import configured Cloudinary instance and AppError (using .js extensions)
import cloudinary from "../config/cloudinary.js";
import { AppError } from "../utils/AppError.js";

// Upload an in-memory PDF buffer to Cloudinary under the user's folder
export const uploadPdfBuffer = (buffer, userId) => {
  return new Promise((resolve, reject) => {
    // Stream the raw PDF buffer directly to Cloudinary without writing to disk
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder: `ai-pdf-chat/${userId}`,
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError("Failed to upload PDF to cloud storage", 502)
          );
        }

        // Return the hosted HTTPS URL and public ID for future deletion
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    // Write the buffer to the Cloudinary upload stream and close it
    uploadStream.end(buffer);
  });
};

// Delete a stored PDF from Cloudinary by its public ID (non-fatal on error)
export const deletePdf = async (publicId) => {
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
  } catch (error) {
    // Log cleanup failures without breaking the caller's flow
    console.error(`Failed to delete PDF from Cloudinary: ${error.message}`);
  }
};
