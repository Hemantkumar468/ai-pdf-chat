// Import React hooks and MessageBubble component (using .jsx extension)
import { useState, useRef, useEffect } from "react";
import MessageBubble from "../components/MessageBubble.jsx";

// Quick starter prompts shown when a chat is empty
const SUGGESTED_PROMPTS = [
  "Summarize this document",
  "What are the key points?",
  "List the main skills or topics",
];

// Detect browser Web Speech API support for live voice-to-text dictation
const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

// Play a gentle chime when the microphone opens or closes
function playMicChime(startFreq = 520, endFreq = 780) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.23);
    osc.onended = () => ctx.close();
  } catch {
    // Ignore audio context errors if blocked by browser policy
  }
}

// ChatGPT-style centered conversation stream with floating input pill & live mic dictation
export default function ChatWindow({
  messages,
  loading,
  onSend,
  disabled,
  documentTitle,
}) {
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const baseInputRef = useRef("");

  // Automatically scroll to the newest message or thinking indicator
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize the textarea height up to a comfortable max height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Stop active speech recognition if the component unmounts
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Toggle live speech-to-text dictation directly into the chat textarea
  const toggleListening = () => {
    setSpeechError("");

    if (!SpeechRecognition) {
      setSpeechError("Voice input is not supported in this browser.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      playMicChime(660, 440);
      setListening(false);
      return;
    }

    // Play an opening sound so the user knows the mic is active
    playMicChime(520, 780);

    // Preserve any text already typed before starting dictation
    baseInputRef.current = input.trim() ? `${input.trim()} ` : "";

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    // Write spoken words directly into the textarea as the user speaks
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setInput(`${baseInputRef.current}${transcript}`);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setSpeechError("Microphone permission denied.");
      } else if (event.error !== "aborted") {
        setSpeechError("Could not capture audio. Try again.");
      }
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  // Submit trimmed non-empty text and clear the textarea
  const submitMessage = (textOverride) => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    const text = (textOverride ?? input).trim();
    if (!text || loading || disabled) {
      return;
    }

    onSend(text);
    if (!textOverride) {
      setInput("");
    }
  };

  // Send on Enter; allow Shift+Enter to insert a newline
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  // Handle form button submission
  const handleSubmit = (e) => {
    e.preventDefault();
    submitMessage();
  };

  return (
    <div className="chatgpt-window">
      {/* Scrollable centered conversation column */}
      <div className="chatgpt-scroll-area">
        <div className="chatgpt-thread">
          {messages.length === 0 && !loading ? (
            <div className="chatgpt-empty">
              <div className="chatgpt-empty-icon">✦</div>
              <h2>{documentTitle || "PDF Chat"}</h2>
              <p>Ask anything about this document.</p>

              <div className="chatgpt-suggestions">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="suggestion-chip"
                    onClick={() => submitMessage(prompt)}
                    disabled={loading || disabled}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <MessageBubble key={idx} message={msg} />
            ))
          )}

          {/* Animated "Thinking..." indicator matching ChatGPT's assistant row */}
          {loading && (
            <div className="chatgpt-row chatgpt-row-assistant">
              <div className="chatgpt-avatar" aria-hidden="true">
                ✦
              </div>
              <div className="chatgpt-assistant-body thinking-bubble">
                Thinking...
              </div>
            </div>
          )}

          {/* Anchor element for auto-scrolling to the bottom */}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Centered floating pill input container with live dictation mic + send button */}
      <div className="chatgpt-composer-wrap">
        <form className="chatgpt-composer" onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            className="chatgpt-textarea"
            rows={1}
            placeholder={
              listening ? "Listening... speak now" : "Message PDF Chat..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading || disabled}
          />

          <button
            type="button"
            className={`chatgpt-mic-btn ${listening ? "listening" : ""}`}
            onClick={toggleListening}
            disabled={loading || disabled}
            aria-label={listening ? "Stop voice dictation" : "Start voice dictation"}
            title={listening ? "Stop listening" : "Speak to type"}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </button>

          <button
            type="submit"
            className="chatgpt-send-btn"
            aria-label="Send message"
            disabled={loading || disabled || !input.trim()}
          >
            ↑
          </button>
        </form>

        {speechError ? (
          <p className="chatgpt-speech-error">{speechError}</p>
        ) : (
          <p className="chatgpt-disclaimer">
            Answers are generated strictly from your uploaded PDF.
          </p>
        )}
      </div>
    </div>
  );
}
