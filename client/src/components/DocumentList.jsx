// Import useNavigate to open the chat view for a selected document
import { useNavigate } from "react-router-dom";

// Render a responsive grid of formal PDF document cards
export default function DocumentList({ documents, onDelete, hasFilter = false }) {
  const navigate = useNavigate();

  // Show a tailored empty-state card when no documents exist or match the filter
  if (documents.length === 0) {
    return (
      <div className="empty-card">
        <p className="empty-state">
          {hasFilter
            ? "No documents match your search filter."
            : "No documents yet. Upload your first PDF."}
        </p>
      </div>
    );
  }

  // Ask for confirmation before deleting a document
  const handleDelete = (id, title) => {
    if (window.confirm(`Delete "${title}"?`)) {
      onDelete(id);
    }
  };

  return (
    <div className="document-grid">
      {documents.map((doc) => {
        const pages = doc.pageCount ?? 0;
        const chunks = doc.chunkCount ?? 0;

        return (
          <article key={doc._id} className="document-card">
            <div className="document-card-top">
              <div className="document-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div className="document-info">
                <h4 className="document-title">{doc.title}</h4>
                <span className="document-date">
                  Indexed{" "}
                  {new Date(doc.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Structured metadata row */}
            <div className="document-meta">
              <span className="meta-badge">
                {pages} {pages === 1 ? "page" : "pages"}
              </span>
              <span className="meta-badge">
                {chunks} {chunks === 1 ? "chunk" : "chunks"}
              </span>
            </div>

            {/* Card actions: open AI chat, view original PDF, or delete document */}
            <div className="document-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate(`/chat/${doc._id}`)}
              >
                Open Chat
              </button>
              {doc.fileUrl && (
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  View PDF
                </a>
              )}
              <button
                type="button"
                className="btn-danger"
                onClick={() => handleDelete(doc._id, doc.title)}
                aria-label={`Delete ${doc.title}`}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
