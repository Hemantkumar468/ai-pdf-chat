// Import Mongoose ODM to connect and interact with MongoDB
import mongoose from "mongoose";

// Connect to MongoDB using the connection string from environment variables
const connectDB = async () => {
  try {
    // Establish the database connection
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log the connected host on success
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    // Log the connection error and terminate the process on failure
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

// Export connectDB as the default export
export default connectDB;
