
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setMessage(
      "Password reset is not available yet. Please contact your administrator."
    );
  };

  return (
    <div className="forgot-page">
      <div className="forgot-brand">
        <div className="forgot-logo">T</div>
        <span>TaskFlow</span>
      </div>

      <div className="forgot-card">
        <div className="forgot-icon">🔐</div>

        <h1>Forgot password?</h1>
        <p>
          Enter your registered email address to get help recovering your
          account.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="forgotEmail">Email address</label>
          <input
            id="forgotEmail"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          {error && <div className="forgot-error">{error}</div>}
          {message && <div className="forgot-message">{message}</div>}

          <button type="submit">Continue</button>
        </form>

        <Link className="back-login" to="/">
          ← Back to login
        </Link>
      </div>

      <p className="forgot-copyright">
        © 2026 TaskFlow. All rights reserved.
      </p>
    </div>
  );
}

export default ForgotPassword;
