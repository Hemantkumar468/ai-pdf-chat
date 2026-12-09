// Import Mongoose to define the Document schema and model
import mongoose from "mongoose";

// Define the schema for uploaded PDF documents
const documentSchema = new mongoose.Schema(
  {
    // Reference to the user who owns this document (indexed for fast user queries)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // Display title of the document
    title: {
      type: String,
      required: true,
      trim: true,
    },
    // Original uploaded filename
    originalName: {
      type: String,
    },
    // Total number of pages extracted from the PDF
    pageCount: {
      type: Number,
    },
    // Total number of text chunks generated for RAG
    chunkCount: {
      type: Number,
    },
    // Public HTTPS URL of the original PDF stored on Cloudinary
    fileUrl: {
      type: String,
    },
    // Cloudinary public ID used to delete the stored PDF
    filePublicId: {
      type: String,
    },
  },
  {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Export the Document model as a named export
export const Document = mongoose.model("Document", documentSchema);
