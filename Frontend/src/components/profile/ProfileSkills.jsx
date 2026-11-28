
import React from "react";

function ProfileSkills({ skills = [], lookingFor = [] }) {
  return (
    <>
      <section className="profile-panel">
        <h3 className="profile-section-heading">Skills</h3>

        <div className="profile-skills-list">
          {skills.length > 0 ? (
            skills.map((skill, index) => (
              <span className="profile-skill-tag" key={index}>
                {skill}
              </span>
            ))
          ) : (
            <p>No skills added yet.</p>
          )}
        </div>
      </section>

      <section className="profile-panel">
        <h3 className="profile-section-heading">
          Looking For
        </h3>

        <div className="profile-looking-list">
          {lookingFor.length > 0 ? (
            lookingFor.map((item, index) => (
              <span className="profile-looking-tag" key={index}>
                {item}
              </span>
            ))
          ) : (
            <p>Not specified.</p>
          )}
        </div>
      </section>
    </>
  );
}

export default ProfileSkills;
