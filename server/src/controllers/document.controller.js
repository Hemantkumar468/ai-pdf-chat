// Import models, services, and utilities (using .js extensions)
import { Document } from "../models/Document.js";
import { Chunk } from "../models/Chunk.js";
import { extractTextFromPdf } from "../services/pdf.service.js";
import { splitIntoChunks } from "../services/chunk.service.js";
import { uploadPdfBuffer, deletePdf } from "../services/storage.service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Upload a PDF, extract its text, split into chunks, store PDF on Cloudinary, and save in MongoDB
export const uploadDocument = asyncHandler(async (req, res) => {
  // Ensure a PDF file was provided in the request
  if (!req.file) {
    throw new AppError("Please upload a PDF file", 400);
  }

  // Enforce a maximum of 10 uploaded documents per user
  const documentCount = await Document.countDocuments({ user: req.user._id });
  if (documentCount >= 10) {
    throw new AppError("Document limit reached, delete an old one", 400);
  }

  // Extract readable text and page count from the uploaded PDF buffer first
  const { text, pageCount } = await extractTextFromPdf(req.file.buffer);

  // Split the extracted text into overlapping chunks for RAG
  const textChunks = splitIntoChunks(text);

  // Upload the original PDF buffer to Cloudinary only after text extraction succeeds
  const { url: fileUrl, publicId: filePublicId } = await uploadPdfBuffer(
    req.file.buffer,
    req.user._id
  );

  let document;
  try {
    // Create the parent Document record with Cloudinary file metadata
    document = await Document.create({
      user: req.user._id,
      title: req.body?.title || req.file.originalname.replace(/\.pdf$/i, ""),
      originalName: req.file.originalname,
      pageCount,
      chunkCount: 0,
      fileUrl,
      filePublicId,
    });

    // Map each text chunk into a Chunk document linked to the Document and User
    const chunkDocs = textChunks.map((chunkText, index) => ({
      document: document._id,
      user: req.user._id,
      text: chunkText,
      index,
    }));

    // Bulk-insert all chunks into MongoDB
    if (chunkDocs.length > 0) {
      await Chunk.insertMany(chunkDocs);
    }

    // Update the document's chunkCount with the actual number of saved chunks
    document.chunkCount = chunkDocs.length;
    await document.save();
  } catch (error) {
    // Clean up the uploaded Cloudinary PDF if saving to MongoDB fails
    await deletePdf(filePublicId);
    throw error;
  }

  res.status(201).json({
    success: true,
    document,
  });
});

// Get all documents belonging to the authenticated user, newest first
export const getDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    documents,
  });
});

// Delete a document owned by the user along with its chunks and Cloudinary PDF
export const deleteDocument = asyncHandler(async (req, res) => {
  // Find the document ensuring it belongs to the requesting user
  const document = await Document.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  // Delete the original PDF from Cloudinary if a public ID is stored
  if (document.filePublicId) {
    await deletePdf(document.filePublicId);
  }

  // Delete all associated chunks before deleting the document record
  await Chunk.deleteMany({ document: document._id });
  await document.deleteOne();

  res.status(200).json({
    success: true,
  });
});
