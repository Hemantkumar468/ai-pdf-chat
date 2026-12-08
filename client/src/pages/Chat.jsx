// Import React hooks, router helpers, Axios instance, auth hook, and ChatWindow
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import useAuth from "../hooks/useAuth.js";
import ChatWindow from "../components/ChatWindow.jsx";

// ChatGPT-style document chat page with left PDF sidebar and main chat area
export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [title, setTitle] = useState("");
  const [messages, setMessages] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch all user documents (for sidebar & title) and chat history on mount / id change
  useEffect(() => {
    const loadChatData = async () => {
      setInitialLoading(true);
      setNotFound(false);

      try {
        const [docsRes, chatRes] = await Promise.all([
          api.get("/documents"),
          api.get(`/chat/${id}`),
        ]);

        const allDocs = docsRes.data.documents || [];
        setDocuments(allDocs);

        // Locate the current document in the user's document list
        const doc = allDocs.find((d) => d._id === id);
        if (!doc) {
          setNotFound(true);
          return;
        }

        setTitle(doc.title);
        setMessages(chatRes.data.messages || []);
      } catch (err) {
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      } finally {
        setInitialLoading(false);
      }
    };

    loadChatData();
  }, [id]);

  // Send a user question to the backend AI endpoint with optimistic UI update
  const handleSend = async (question) => {
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setSending(true);

    try {
      const res = await api.post(`/chat/${id}`, { question });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.answer,
          sources: res.data.sources || [],
        },
      ]);
      return res.data.answer;
    } catch (err) {
      const errMsg = err.response?.data?.message || "Something went wrong";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: errMsg,
          sources: [],
        },
      ]);
      return errMsg;
    } finally {
      setSending(false);
    }
  };

  // Clear all messages for this document after user confirmation
  const handleClearChat = async () => {
    if (!window.confirm("Clear all chat messages for this document?")) {
      return;
    }

    try {
      await api.delete(`/chat/${id}`);
      setMessages([]);
    } catch {
      // Keep existing messages if the delete request fails
    }
  };

  // Log out and return to login screen
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="chatgpt-layout">
      {/* Mobile backdrop when sidebar drawer is open */}
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left ChatGPT-style sidebar with PDF list and user footer */}
      <aside className={`chatgpt-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Link to="/dashboard" className="sidebar-new-btn">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back</span>
          </Link>
        </div>

        <div className="sidebar-section-label">Your PDFs</div>

        <nav className="sidebar-list">
          {documents.map((doc) => (
            <Link
              key={doc._id}
              to={`/chat/${doc._id}`}
              className={`sidebar-item ${doc._id === id ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sidebar-item-title">{doc.title}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            {user?.avatar && (
              <img
                src={user.avatar}
                alt={user.name}
                className="navbar-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="sidebar-user-name">{user?.name}</span>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main ChatGPT content area */}
      <div className="chatgpt-main">
        <header className="chatgpt-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <h1 className="topbar-title">{title || "PDF Chat"}</h1>
          </div>

          <button
            type="button"
            className="topbar-clear-btn"
            onClick={handleClearChat}
            disabled={sending || messages.length === 0 || notFound}
          >
            Clear chat
          </button>
        </header>

        {initialLoading ? (
          <div className="chatgpt-center-state">Loading chat...</div>
        ) : notFound ? (
          <div className="chatgpt-center-state">
            <div className="card">
              <h1>Document Not Found</h1>
              <p>This PDF does not exist or you do not have access to it.</p>
              <Link to="/dashboard" className="btn-primary">
                Back to dashboard
              </Link>
            </div>
          </div>
        ) : (
          <ChatWindow
            messages={messages}
            loading={sending}
            onSend={handleSend}
            disabled={initialLoading}
            documentTitle={title}
          />
        )}
      </div>
    </div>
  );
}
