// Import Navigate for redirecting already-authenticated users and useAuth hook
import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

// Polished, mobile-first split-screen login page with Google OAuth sign-in
export default function Login() {
  const { user, loading } = useAuth();

  // Redirect authenticated users straight to the dashboard
  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Initiate Google OAuth login by navigating to the backend endpoint
  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        {/* Left brand & value-proposition panel (stacked on mobile, side-by-side on desktop) */}
        <section className="login-hero">
          <div className="login-brand-row">
            <span className="brand-badge" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
            <span className="login-brand-name">PDF Chat</span>
          </div>

          <h2 className="login-hero-title">
            Turn any PDF into an instant, searchable conversation.
          </h2>
          <p className="login-hero-desc">
            Upload reports, resumes, or research papers and get clear answers
            grounded directly in your documents.
          </p>

          <ul className="login-features">
            <li>
              <span className="feature-dot" aria-hidden="true">✓</span>
              <span>Fast PDF parsing &amp; smart text chunking</span>
            </li>
            <li>
              <span className="feature-dot" aria-hidden="true">✓</span>
              <span>AI answers with exact chunk source citations</span>
            </li>
            <li>
              <span className="feature-dot" aria-hidden="true">✓</span>
              <span>Private workspace secured by Google OAuth</span>
            </li>
          </ul>
        </section>

        {/* Right sign-in panel */}
        <section className="login-panel">
          <div className="login-card">
            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">
              Sign in to access your documents and conversations.
            </p>

            <button
              type="button"
              className="google-btn"
              onClick={handleGoogleLogin}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="login-divider">
              <span>Quick &amp; passwordless</span>
            </div>

            <p className="login-footnote">
              We use your Google account only to identify your private document
              workspace.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
