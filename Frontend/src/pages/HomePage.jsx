import React from "react";
import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import CommunityStrip from "../components/landing/CommunityStrip";
import Features from "../components/landing/Features";
import Footer from "../components/landing/Footer";
import "../style/landing.css";

function HomePage() {
  return (
    <div className="campfire-landing-page">
      {/* 1. Navbar */}
      <Navbar />

      <main>
        {/* 2. Hero Section */}
        <Hero />

        {/* 3. Community Introduction Strip */}
        <CommunityStrip />

        {/* 6. Features Grid */}
        <Features />

      </main>

      {/* 10. Footer */}
      <Footer />
    </div>
  );
}

export default HomePage;
