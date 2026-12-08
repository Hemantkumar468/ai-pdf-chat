// Import AppError for standardized external API errors (using .js extension)
import { AppError } from "../utils/AppError.js";

// System instruction constraining the AI to answer strictly from provided context
const SYSTEM_PROMPT =
  "Answer ONLY using the context given. If the answer is not in the context, say you could not find it in the document. Be clear and short.";

// Send the user question, retrieved chunks, and recent chat history to Google's Gemini API
export const askAI = async ({ question, chunks, history = [] }) => {
  // Format numbered context chunks for the user prompt
  const numberedContext = chunks
    .map((chunk, idx) => `[${idx + 1}] ${chunk.text}`)
    .join("\n\n");

  const userContent = `Context:\n${numberedContext}\n\nQuestion: ${question}`;

  // Convert the last 6 history messages to Gemini's "user" / "model" format
  const recentHistory = history.slice(-6).map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const contents = [
    ...recentHistory,
    {
      role: "user",
      parts: [{ text: userContent }],
    },
  ];

  // Call the Gemini generateContent endpoint using Node's built-in fetch
  const model = process.env.AI_MODEL || "gemini-3.5-flash-lite";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
        },
      }),
    }
  );

  // Throw a 502 Bad Gateway error if the Gemini API request fails
  if (!response.ok) {
    throw new AppError("AI service failed", 502);
  }

  const data = await response.json();

  // Extract and return the assistant's text response
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
};
