// Import Mongoose to define the Chunk schema and model
import mongoose from "mongoose";

// Define the schema for text chunks belonging to a PDF document
const chunkSchema = new mongoose.Schema({
  // Reference to the parent Document (indexed for fast retrieval)
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Document",
    required: true,
    index: true,
  },
  // Reference to the user who owns this chunk
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Extracted text content of this chunk
  text: {
    type: String,
    required: true,
  },
  // Sequential position of the chunk within the document
  index: {
    type: Number,
    required: true,
  },
});

// Export the Chunk model as a named export
export const Chunk = mongoose.model("Chunk", chunkSchema);
