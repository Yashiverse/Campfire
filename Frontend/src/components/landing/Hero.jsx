import React from "react";
import { useNavigate } from "react-router-dom";

function Hero() {
  const navigate = useNavigate();

  return (
    <section className="campfire-hero-section" id="hero">
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-headline">
            Great Ideas Grow 
            <span className="hero-highlight"> Better Together.</span>
          </h1>

          <div className="hero-actions">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={() => navigate("/projects")}
            >
              <span>Find Your Team</span>

              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.166 10h11.667m-4.166-4.167L15.834 10l-4.167 4.167"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              className="hero-btn-secondary"
              onClick={() => navigate("/projects")}
            >
              <span>Explore Projects</span>
              <span className="arrow-down">↓</span>
            </button>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="/campfire-hero.png"
            alt="A sculptural campfire"
            className="hero-fire-image"
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;