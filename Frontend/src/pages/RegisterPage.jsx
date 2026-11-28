
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import SocialAuthModal from "../components/SocialAuthModal";
import "../style/auth.css";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [socialModal, setSocialModal] = useState({
    isOpen: false,
    provider: "google",
  });

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await register(formData);

      navigate("/login");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    setSocialModal({ isOpen: true, provider: "google" });
  };

  const handleGithubSignUp = () => {
    setSocialModal({ isOpen: true, provider: "github" });
  };

  return (
    <main className="register-page">
      <section className="auth-layout register-layout">

        {/* LEFT: REGISTER FORM */}
        <div className="auth-form-panel">

          <div className="auth-panel-header">
            <Link to="/" className="auth-brand">
              <span className="auth-brand-mark">C</span>
              <span>Campfire</span>
            </Link>
          </div>

          <div className="auth-form-content">

            {error && (
              <p className="register-error">{error}</p>
            )}

            <form
              onSubmit={handleSubmit}
              className="register-form auth-fields"
            >

              <div className="auth-input-group">
                <label htmlFor="name">
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="username">
                  Username
                </label>

                <input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  minLength="6"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="auth-primary-button"
              >
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </button>

            </form>

            <div className="register-divider auth-divider">
              <span>OR CONTINUE WITH</span>
            </div>

            <div className="social-buttons-stack auth-socials">

              <button
                type="button"
                className="register-google-button"
                onClick={handleGoogleSignUp}
              >
                <span className="register-google-icon">
                  G
                </span>
                <span>Google</span>
              </button>

              <button
                type="button"
                className="register-github-button"
                onClick={handleGithubSignUp}
              >
                <span className="register-github-icon">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                </span>
                <span>GitHub</span>
              </button>

            </div>

            <p className="register-switch auth-switch">
              Already have an account?{" "}
              <Link to="/login">
                Sign in
              </Link>
            </p>

          </div>
        </div>

        {/* RIGHT: DECORATIVE VISUAL PANEL */}
        <div className="auth-visual-panel register-visual">

          <div className="auth-visual-decoration">
            <span className="auth-decoration-dot dot-one"></span>
            <span className="auth-decoration-dot dot-two"></span>
            <span className="auth-decoration-dot dot-three"></span>
          </div>

          <div className="auth-visual-art">
            <div className="auth-art-circle auth-art-circle-one"></div>
            <div className="auth-art-circle auth-art-circle-two"></div>

            <div className="auth-art-card auth-art-card-one">
              <span className="auth-art-card-icon">✦</span>
              <span>Ideas</span>
            </div>

            <div className="auth-art-card auth-art-card-two">
              <span className="auth-art-card-icon">↗</span>
              <span>Build</span>
            </div>

            <div className="auth-art-card auth-art-card-three">
              <span className="auth-art-card-icon">♡</span>
              <span>Connect</span>
            </div>

            <div className="auth-art-center">
              <span>✦</span>
            </div>
          </div>

        </div>

      </section>

      {/* SOCIAL AUTHENTICATION MODAL */}
      <SocialAuthModal
        isOpen={socialModal.isOpen}
        provider={socialModal.provider}
        mode="register"
        onClose={() =>
          setSocialModal((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
        onSuccess={() => navigate("/projects")}
      />
    </main>
  );
}

export default Register;
