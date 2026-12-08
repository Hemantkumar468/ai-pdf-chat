// Import React hooks, Axios instance, and dashboard UI components (using .jsx extensions)
import { useState, useEffect, useCallback, useMemo } from "react";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import UploadBox from "../components/UploadBox.jsx";
import DocumentList from "../components/DocumentList.jsx";

// Formal executive dashboard for uploading, filtering, and managing PDF documents
export default function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Fetch all documents belonging to the authenticated user
  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/documents");
      setDocuments(res.data.documents || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load documents on initial mount
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Delete a document on the server and remove it from local state
  const handleDelete = async (id) => {
    setError("");
    try {
      await api.delete(`/documents/${id}`);
      setDocuments((prev) => prev.filter((doc) => doc._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete document.");
    }
  };

  // Compute aggregate workspace metrics
  const stats = useMemo(() => {
    return documents.reduce(
      (acc, doc) => ({
        pages: acc.pages + (doc.pageCount ?? 0),
        chunks: acc.chunks + (doc.chunkCount ?? 0),
      }),
      { pages: 0, chunks: 0 }
    );
  }, [documents]);

  // Filter and sort documents based on search query and sort order
  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? documents.filter((doc) => doc.title.toLowerCase().includes(query))
      : [...documents];

    if (sortBy === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [documents, searchQuery, sortBy]);

  return (
    <div className="app-layout">
      <Navbar />

      <main className="container">
        <div className="dashboard-header">
          <div>
            <h1>Document Workspace</h1>
            <p>
              Upload PDF documents to index content and query with
              citation-backed AI responses.
            </p>
          </div>
        </div>

        {/* Workspace summary metrics */}
        <section className="metrics-grid" aria-label="Workspace summary">
          <div className="metric-card">
            <span className="metric-label">Documents</span>
            <strong className="metric-value">{documents.length} / 10</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Pages Processed</span>
            <strong className="metric-value">{stats.pages}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Indexed Chunks</span>
            <strong className="metric-value">{stats.chunks}</strong>
          </div>
        </section>

        {/* PDF upload area; refetches document list after a successful upload */}
        <UploadBox onUploaded={fetchDocuments} />

        <section className="documents-section">
          <div className="section-toolbar">
            <div className="section-title-group">
              <h2>Document Library</h2>
              <span className="count-badge">{filteredDocuments.length}</span>
            </div>

            <div className="toolbar-controls">
              <input
                type="search"
                className="search-input"
                placeholder="Filter by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter documents by title"
              />
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort documents"
              >
                <option value="newest">Newest first</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <p className="loading-text">Loading documents...</p>
          ) : (
            <DocumentList
              documents={filteredDocuments}
              onDelete={handleDelete}
              hasFilter={Boolean(searchQuery.trim())}
            />
          )}
        </section>
      </main>
    </div>
  );
}
