// Import Link and useNavigate for navigation, and useAuth for user/logout
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

// Formal top navigation bar displaying workspace branding, user profile, and sign-out
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Log out via API and redirect to the login page
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-badge" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </span>
          <span>PDF Chat</span>
          <span className="brand-tag">Workspace</span>
        </Link>

        {/* Authenticated user avatar, display name, and sign-out button */}
        <div className="navbar-user">
          <div className="user-chip">
            {user?.avatar && (
              <img
                src={user.avatar}
                alt={user.name}
                className="navbar-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="navbar-name">{user?.name}</span>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
