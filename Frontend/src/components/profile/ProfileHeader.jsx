
import React from "react";

function ProfileHeader({ profile, onEdit }) {
  const getInitials = (name) =>
    name
      ?.split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <section className="profile-hero-card">
      <div className="profile-cover"></div>

      <div className="profile-header-content">
        <div className="profile-avatar">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={profile.fullName}
            />
          ) : (
            <span>{getInitials(profile.fullName)}</span>
          )}
        </div>

        <div className="profile-header-info">
          <h1>{profile.fullName || "User"}</h1>

          {profile.username && (
            <p>@{profile.username}</p>
          )}

          {profile.headline && (
            <p className="profile-headline">
              {profile.headline}
            </p>
          )}
        </div>

        <button
          className="profile-edit-button"
          onClick={onEdit}
        >
          Edit Profile
        </button>
      </div>
    </section>
  );
}

export default ProfileHeader;
