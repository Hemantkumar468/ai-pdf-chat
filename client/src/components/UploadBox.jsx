// Import React hooks and configured Axios instance
import { useState, useRef } from "react";
import api from "../api/axios.js";

// Maximum allowed PDF file size (10 MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Modern drag-and-drop PDF upload box with client-side validation
export default function UploadBox({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  // Validate selected file type and size on the client
  const validateAndSetFile = (selected) => {
    setError("");
    setSuccess("");

    if (!selected) {
      setFile(null);
      return;
    }

    const isPdf =
      selected.type === "application/pdf" ||
      selected.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Only PDF files are allowed.");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError("File size must be under 10 MB.");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setFile(selected);
  };

  // Handle native file picker change
  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files?.[0]);
  };

  // Handle drag-and-drop file selection
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!uploading) {
      validateAndSetFile(e.dataTransfer.files?.[0]);
    }
  };

  // Clear the currently selected file before upload
  const clearFile = () => {
    setFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload the validated PDF to the backend as multipart/form-data
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      await api.post("/documents", formData);

      setSuccess("PDF uploaded and ready to chat.");
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onUploaded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload PDF.");
    } finally {
      setUploading(false);
    }
  };

  // Format file size in KB or MB for display
  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(0)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <form
      className={`upload-box ${dragging ? "dragging" : ""}`}
      onSubmit={handleUpload}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {/* Hidden native input triggered by clicking the dropzone */}
      <input
        ref={fileInputRef}
        id="pdf-file-input"
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        disabled={uploading}
        className="sr-only"
      />

      <label htmlFor="pdf-file-input" className="upload-dropzone">
        <div className="upload-icon" aria-hidden="true">
          ↑
        </div>
        <h3>Upload a PDF document</h3>
        <p className="upload-hint">
          Drag and drop your PDF here, or{" "}
          <span className="upload-browse">browse files</span> (max 10 MB)
        </p>
      </label>

      {/* Selected file chip and upload action */}
      {file && (
        <div className="upload-selected-row">
          <div className="selected-file-pill">
            <span className="selected-file-name">{file.name}</span>
            <span className="selected-file-size">{formatSize(file.size)}</span>
            {!uploading && (
              <button
                type="button"
                className="clear-file-btn"
                onClick={clearFile}
                aria-label="Remove selected file"
              >
                ×
              </button>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload PDF"}
          </button>
        </div>
      )}

      {/* Display validation/server errors or upload confirmation */}
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
    </form>
  );
}
