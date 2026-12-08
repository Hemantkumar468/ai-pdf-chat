// Import the Chunk model to query stored document chunks (using .js extension)
import { Chunk } from "../models/Chunk.js";

// Common stop words to exclude from keyword scoring
const STOP_WORDS = new Set([
  "the",
  "and",
  "what",
  "is",
  "are",
  "for",
  "with",
  "this",
  "that",
  "from",
]);

// NOTE: This is a simple keyword-based search implementation and can be replaced
// by vector/embedding similarity search later without changing callers.
export const findRelevantChunks = async (
  documentId,
  userId,
  question,
  limit = 4
) => {
  // Load all chunks belonging to the target document and user
  const chunks = await Chunk.find({ document: documentId, user: userId });

  if (chunks.length === 0) {
    return [];
  }

  // Extract lowercase keywords, filtering out short words (< 3 chars) and stop words
  const keywords = question
    .toLowerCase()
    .split(/\W+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));

  if (keywords.length === 0) {
    return [];
  }

  // Score each chunk by counting total occurrences of all keywords
  const scoredChunks = chunks
    .map((chunk) => {
      const lowerText = chunk.text.toLowerCase();
      let score = 0;

      for (const word of keywords) {
        // Count how many times this keyword appears in the chunk
        let idx = lowerText.indexOf(word);
        while (idx !== -1) {
          score += 1;
          idx = lowerText.indexOf(word, idx + word.length);
        }
      }

      return { chunk, score };
    })
    // Keep only chunks that matched at least one keyword
    .filter((item) => item.score > 0)
    // Sort highest score first
    .sort((a, b) => b.score - a.score)
    // Take at most `limit` top chunks
    .slice(0, limit)
    .map((item) => item.chunk);

  return scoredChunks;
};
