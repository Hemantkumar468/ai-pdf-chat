// Import Link from react-router-dom for client-side navigation
import { Link } from "react-router-dom";

// Fallback 404 page for unmatched routes
export default function NotFound() {
  return (
    <div className="centered-page">
      <div className="card">
        <h1>404 - Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
}
