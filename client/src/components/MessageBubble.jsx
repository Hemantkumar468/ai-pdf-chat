import { useState } from "react";

// Render inline formatting (**bold** and `code`) inside a text line
function renderInline(text) {
  // Split on **bold** or `code` tokens
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

// Lightweight Markdown renderer for assistant replies (bullets, headings, paragraphs)
function FormattedContent({ content }) {
  const lines = content.split("\n");
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`list-${blocks.length}`} className="md-list">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    // Group consecutive bullet lines (* or -) into a <ul>
    if (/^[*-]\s+/.test(trimmed)) {
      listItems.push(trimmed.replace(/^[*-]\s+/, ""));
      return;
    }

    flushList();

    if (!trimmed) {
      return;
    }

    // Render markdown headings (### / ## / #)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      blocks.push(
        <p key={`h-${blocks.length}`} className="md-heading">
          {renderInline(headingMatch[2])}
        </p>
      );
      return;
    }

    blocks.push(
      <p key={`p-${blocks.length}`} className="md-paragraph">
        {renderInline(trimmed)}
      </p>
    );
  });

  flushList();

  return <div className="md-content">{blocks}</div>;
}

// Render a single ChatGPT-style message row for user or assistant
export default function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const isUser = message.role === "user";
  const hasSources =
    !isUser && Array.isArray(message.sources) && message.sources.length > 0;

  // Copy assistant response text to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  // Read assistant response aloud using browser SpeechSynthesis
  const handleSpeak = () => {
    if (!("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const clean = message.content
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^#{1,3}\s+/gm, "")
      .replace(/^[*-]\s+/gm, "");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (isUser) {
    return (
      <div className="chatgpt-row chatgpt-row-user">
        <div className="chatgpt-user-bubble">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="chatgpt-row chatgpt-row-assistant">
      {/* Subtle AI avatar badge on the left */}
      <div className="chatgpt-avatar" aria-hidden="true">
        ✦
      </div>

      <div className="chatgpt-assistant-body">
        <FormattedContent content={message.content} />

        {/* Display 1-based chunk source badges and copy action beneath assistant answers */}
        <div className="chatgpt-msg-footer">
          {hasSources && (
            <div className="chatgpt-sources">
              <span className="sources-label">Sources:</span>
              {message.sources.map((idx) => (
                <span key={idx} className="source-pill">
                  chunk {idx + 1}
                </span>
              ))}
            </div>
          )}

          <div className="msg-actions">
            <button
              type="button"
              className="copy-msg-btn"
              onClick={handleSpeak}
              aria-label={speaking ? "Stop reading" : "Listen to response"}
            >
              {speaking ? "Stop" : "Listen"}
            </button>
            <button
              type="button"
              className="copy-msg-btn"
              onClick={handleCopy}
              aria-label="Copy response"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
