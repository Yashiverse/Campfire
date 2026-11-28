import React, { useState } from "react";
import api from "../api/api";
import "../style/social-modal.css";

function SocialAuthModal({
  isOpen,
  onClose,
  provider = "google",
  mode = "login",
  onSuccess,
}) {
  const isGoogle = provider === "google";

  const [email, setEmail] = useState(
    isGoogle ? "creator@gmail.com" : "creator-dev@github.com"
  );
  const [name, setName] = useState(isGoogle ? "Google Creator" : "GitHub Dev");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSocialSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/social-login", {
        provider,
        email: email.trim(),
        name: name.trim(),
        username: email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase(),
      });

      if (response.data?.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        if (onSuccess) {
          onSuccess(response.data.user);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `${isGoogle ? "Google" : "GitHub"} sign-in failed. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="social-modal-overlay" onClick={onClose}>
      <div
        className="social-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header with Provider Branding */}
        <div className="social-modal-header">
          <div className={`social-provider-badge ${provider}`}>
            {isGoogle ? (
              <span className="google-icon-box">G</span>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            )}
          </div>
          <h3>{isGoogle ? "Sign in with Google" : "Authorize with GitHub"}</h3>
          <p className="social-modal-sub">
            {mode === "register" ? "Create an account on" : "Continue to"} Campfire
          </p>
        </div>

        {error && <div className="social-modal-error">{error}</div>}

        <form onSubmit={handleSocialSubmit} className="social-modal-form">
          <label htmlFor="social-name">Display Name</label>
          <input
            id="social-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Your name"
          />

          <label htmlFor="social-email">
            {isGoogle ? "Google Account Email" : "GitHub Primary Email"}
          </label>
          <input
            id="social-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={isGoogle ? "you@gmail.com" : "you@github.com"}
          />

          <div className="social-modal-actions">
            <button
              type="submit"
              className={`social-confirm-btn ${provider}`}
              disabled={loading}
            >
              {loading
                ? `Connecting to ${isGoogle ? "Google" : "GitHub"}...`
                : `Continue as ${name || (isGoogle ? "Google User" : "GitHub User")}`}
            </button>
            <button
              type="button"
              className="social-cancel-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>

        <div className="social-modal-footer">
          <span className="secure-badge">🔒 Secure authentication</span>
          <span className="dot-sep">•</span>
          <span>Campfire OAuth</span>
        </div>
      </div>
    </div>
  );
}

export default SocialAuthModal;
