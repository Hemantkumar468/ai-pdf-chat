// Import Mongoose to define the Chat schema and model
import mongoose from "mongoose";

// Define the schema for a single message within a chat conversation
const messageSchema = new mongoose.Schema(
  {
    // Sender role: either the user or the AI assistant
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    // Text content of the message
    content: {
      type: String,
      required: true,
    },
    // Array of chunk indexes referenced by an assistant response
    sources: {
      type: [Number],
      default: [],
    },
  },
  { _id: false }
);

// Define the schema for a user's chat history on a specific document
const chatSchema = new mongoose.Schema(
  {
    // Reference to the owning user
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Reference to the document being discussed
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    // Ordered list of messages in this conversation
    messages: {
      type: [messageSchema],
      default: [],
    },
  },
  {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Enforce one chat thread per (user, document) pair
chatSchema.index({ user: 1, document: 1 }, { unique: true });

// Export the Chat model as a named export
export const Chat = mongoose.model("Chat", chatSchema);
