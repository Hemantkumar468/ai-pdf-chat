// Import models, services, and utilities (using .js extensions)
import { Chat } from "../models/Chat.js";
import { Document } from "../models/Document.js";
import { Chunk } from "../models/Chunk.js";
import { findRelevantChunks } from "../services/search.service.js";
import { askAI } from "../services/ai.service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Handle a user question on a specific PDF document using RAG
export const sendMessage = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  const rawQuestion = req.body?.question;

  // Validate that question is a non-empty string
  if (typeof rawQuestion !== "string" || rawQuestion.trim().length === 0) {
    throw new AppError("Question must be a non-empty string", 400);
  }

  const question = rawQuestion.trim();

  // Enforce a 500-character maximum length on user questions
  if (question.length > 500) {
    throw new AppError("Question must be 500 characters or less", 400);
  }

  // Verify the target document exists and belongs to the authenticated user
  const document = await Document.findOne({
    _id: documentId,
    user: req.user._id,
  });

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  // Find or initialize the chat thread for this user and document
  let chat = await Chat.findOne({
    user: req.user._id,
    document: document._id,
  });

  if (!chat) {
    chat = new Chat({
      user: req.user._id,
      document: document._id,
      messages: [],
    });
  }

  // Detect broad summary-style questions that benefit from opening document chunks
  const isSummaryQuery = /\b(summarize|summary|overview|about)\b/i.test(
    question
  );

  // Retrieve relevant chunks via keyword search, or fall back to the first 5 chunks
  let chunks = isSummaryQuery
    ? []
    : await findRelevantChunks(document._id, req.user._id, question);

  if (chunks.length === 0) {
    chunks = await Chunk.find({
      document: document._id,
      user: req.user._id,
    })
      .sort({ index: 1 })
      .limit(5);
  }

  let answer;
  let sources = [];

  // Only fall back to the fixed message if the document has no chunks at all
  if (chunks.length === 0) {
    answer = "I could not find this in the document";
  } else {
    // Query the AI with the retrieved chunks and existing conversation history
    answer = await askAI({
      question,
      chunks,
      history: chat.messages,
    });
    sources = chunks.map((chunk) => chunk.index);
  }

  // Append both the user question and assistant reply to the chat history
  chat.messages.push(
    { role: "user", content: question },
    { role: "assistant", content: answer, sources }
  );

  // Persist the updated chat document
  await chat.save();

  res.status(200).json({
    success: true,
    answer,
    sources,
  });
});

// Return the chat messages for a specific document and user
export const getChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({
    user: req.user._id,
    document: req.params.documentId,
  });

  res.status(200).json({
    success: true,
    messages: chat ? chat.messages : [],
  });
});

// Delete the chat history for a specific document and user
export const clearChat = asyncHandler(async (req, res) => {
  await Chat.findOneAndDelete({
    user: req.user._id,
    document: req.params.documentId,
  });

  res.status(200).json({
    success: true,
  });
});
