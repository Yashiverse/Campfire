
import React from "react";

function ProfileDetails({
  location,
  availability,
  education,
  college,
  github,
  linkedin,
  portfolio,
}) {
  return (
    <section className="profile-panel profile-details">
      <h3 className="profile-section-heading">Details</h3>

      {location && (
        <div className="profile-detail-item">
          <span>📍</span>
          <span>{location}</span>
        </div>
      )}

      {availability && (
        <div className="profile-detail-item">
          <span>🟢</span>
          <span>{availability}</span>
        </div>
      )}

      {education && (
        <div className="profile-education-item">
          <h4>{education}</h4>
          {college && <p>{college}</p>}
        </div>
      )}

      <div className="profile-social-links">
        {github && (
          <a href={github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        )}

        {linkedin && (
          <a href={linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        )}

        {portfolio && (
          <a href={portfolio} target="_blank" rel="noreferrer">
            Portfolio ↗
          </a>
        )}
      </div>
    </section>
  );
}

export default ProfileDetails;
