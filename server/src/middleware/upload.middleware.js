// Import multer for handling multipart/form-data file uploads
import multer from "multer";

// Import AppError for standardized validation errors (using .js extension)
import { AppError } from "../utils/AppError.js";

// Store uploaded files in memory as a Buffer (no files written to disk)
const storage = multer.memoryStorage();

// Allow only PDF files and reject any other MIME type
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new AppError("Only PDF files are allowed", 400), false);
  }
};

// Configure multer with memory storage, PDF filter, and a 10 MB size limit
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB in bytes
  },
});

// Export middleware to handle a single uploaded file under the "file" field
export const uploadPdf = upload.single("file");
