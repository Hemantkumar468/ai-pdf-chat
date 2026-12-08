// Import Mongoose to define the User schema and model
import mongoose from "mongoose";

// Define the schema for authenticated users
const userSchema = new mongoose.Schema(
  {
    // User's display name from Google profile
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // User's email address, stored in lowercase and unique across accounts
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Unique Google account identifier (sub claim)
    googleId: {
      type: String,
      unique: true,
    },
    // URL to the user's Google profile picture
    avatar: {
      type: String,
    },
  },
  {
    // Automatically manage createdAt and updatedAt fields
    timestamps: true,
  }
);

// Export the User model as a named export
export const User = mongoose.model("User", userSchema);
