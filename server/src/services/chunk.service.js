// Split extracted PDF text into overlapping chunks for RAG retrieval
export const splitIntoChunks = (text, size = 800, overlap = 100) => {
  // Collapse consecutive whitespace/newlines into single spaces and trim edges
  const cleanedText = text.replace(/\s+/g, " ").trim();

  if (!cleanedText) {
    return [];
  }

  const chunks = [];
  // Step forward by (size - overlap) so the last `overlap` chars repeat in the next chunk
  const step = Math.max(1, size - overlap);

  for (let start = 0; start < cleanedText.length; start += step) {
    const chunk = cleanedText.slice(start, start + size).trim();
    if (chunk) {
      chunks.push(chunk);
    }
    // Stop once we have reached the end of the text
    if (start + size >= cleanedText.length) {
      break;
    }
  }

  return chunks;
};
