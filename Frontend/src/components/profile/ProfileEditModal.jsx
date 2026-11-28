
import React, { useEffect, useState } from "react";

function ProfileEditModal({ profile, onClose, onSave }) {
  const [formData, setFormData] = useState(profile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      await onSave({
        ...formData,
        skills: typeof formData.skills === "string"
          ? formData.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
          : formData.skills,
        lookingFor: typeof formData.lookingFor === "string"
          ? formData.lookingFor.split(",").map((item) => item.trim()).filter(Boolean)
          : formData.lookingFor,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div
        className="profile-edit-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Edit Profile</h2>

        <form onSubmit={handleSubmit}>
          <div className="profile-edit-fields">

            <label>
              Full Name
              <input
                name="fullName"
                value={formData.fullName || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Username
              <input
                name="username"
                value={formData.username || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Headline
              <input
                name="headline"
                value={formData.headline || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Bio
              <textarea
                name="bio"
                value={formData.bio || ""}
                onChange={handleChange}
                rows={4}
              />
            </label>

            <label>
              Location
              <input
                name="location"
                value={formData.location || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Availability
              <input
                name="availability"
                value={formData.availability || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Skills (comma separated)
              <input
                name="skills"
                value={
                  Array.isArray(formData.skills)
                    ? formData.skills.join(", ")
                    : formData.skills || ""
                }
                onChange={handleChange}
              />
            </label>

            <label>
              Looking For (comma separated)
              <input
                name="lookingFor"
                value={
                  Array.isArray(formData.lookingFor)
                    ? formData.lookingFor.join(", ")
                    : formData.lookingFor || ""
                }
                onChange={handleChange}
              />
            </label>

            <label>
              Education
              <input
                name="education"
                value={formData.education || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              College
              <input
                name="college"
                value={formData.college || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              GitHub URL
              <input
                name="github"
                value={formData.github || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              LinkedIn URL
              <input
                name="linkedin"
                value={formData.linkedin || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Portfolio URL
              <input
                name="portfolio"
                value={formData.portfolio || ""}
                onChange={handleChange}
              />
            </label>

            <label>
              Profile Image URL
              <input
                name="avatar"
                value={formData.avatar || ""}
                onChange={handleChange}
              />
            </label>

          </div>

          <div className="profile-modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileEditModal;
