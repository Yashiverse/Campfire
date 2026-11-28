
import React from "react";

function ProfileAbout({ bio }) {
  return (
    <section className="profile-panel profile-about">
      <h3 className="profile-section-heading">About</h3>
      <p className="profile-bio">
        {bio || "No bio added yet."}
      </p>
    </section>
  );
}

export default ProfileAbout;
