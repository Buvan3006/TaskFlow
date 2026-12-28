import { useNavigate } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <span className="not-found-code">404</span>

        <div className="not-found-icon">🔍</div>

        <h1>Page Not Found</h1>

        <p>
          Oops! The page you're looking for doesn't exist or may have been
          moved.
        </p>

        <button
          className="not-found-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <button
          className="not-found-home"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    </main>
  );
}

export default NotFound;