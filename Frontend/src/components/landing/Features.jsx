import React from "react";

function Features() {
    const features = [
        {
            title: "PROJECT DISCOVERY",
            desc: "Explore projects, ideas and opportunities that match your interests.",
            icon: "🧭",
            color: "#FF874B",
        },
        {
            title: "SKILL-BASED MATCHING",
            desc: "Find collaborators based on their technical skills and interests.",
            icon: "⚡",
            color: "#FFD66B",
        },
        {
            title: "TEAM FORMATION",
            desc: "Create teams, invite collaborators and bring the right people together.",
            icon: "🏕️",
            color: "#FFE4A3",
        },
        {
            title: "CREATOR PROFILES",
            desc: "Showcase your skills, experience, interests and previous projects.",
            icon: "👤",
            color: "#9BBF91",
        },
        {
            title: "COLLABORATION",
            desc: "Connect with teammates and work towards shared project goals.",
            icon: "✨",
            color: "#FF874B",
        },
        {
            title: "PROJECT SHOWCASE",
            desc: "Share your completed work and let others discover what you've created.",
            icon: "🏆",
            color: "#C96A32",
        },
    ];

    return (
        <section className="features-section" id="features">
            <div className="features-container">

                {/* Feature Cards */}
                <div className="features-grid">
                    {features.map((item, index) => (
                        <div
                            key={item.title}
                            className="feature-card"
                            style={{ "--feat-color": item.color }}
                        >
                            <div className="feature-card-top">
                                <div className="feature-icon-bubble">
                                    {item.icon}
                                </div>

                                <span className="feature-index">
                                    0{index + 1}
                                </span>
                            </div>

                            <h3 className="feature-title">
                                {item.title}
                            </h3>

                            <p className="feature-desc">
                                {item.desc}
                            </p>

                            <div className="feature-hover-line" />
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

export default Features;