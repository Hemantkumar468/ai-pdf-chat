// Import PDFParse from pdf-parse v2 to extract text from PDF buffers
import { PDFParse } from "pdf-parse";

// Import AppError for validation errors (using .js extension)
import { AppError } from "../utils/AppError.js";

// Extract raw text and total page count from an in-memory PDF buffer
export const extractTextFromPdf = async (buffer) => {
  // Initialize the PDF parser with the uploaded file buffer
  const parser = new PDFParse({ data: buffer });

  try {
    // Parse text content across all pages
    const result = await parser.getText();
    const text = result.text?.trim() || "";

    // Reject PDFs that contain no extractable text (e.g., scanned images)
    if (!text) {
      throw new AppError(
        "No readable text found in PDF. Scanned image PDFs are not supported.",
        400
      );
    }

    // Return extracted text and total page count
    return {
      text,
      pageCount: result.total || result.pages?.length || 0,
    };
  } finally {
    // Release parser resources in all cases
    await parser.destroy();
  }
};
