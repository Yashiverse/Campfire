
import React, { useState } from "react";

function AddProjectModal({ onClose, onSubmit, submitting }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [teamSize, setTeamSize] = useState(1);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const requiredSkills = skillsInput
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (requiredSkills.length === 0) {
      setError("Please add at least one required skill.");
      return;
    }

    if (Number(teamSize) < 1) {
      setError("Team size must be at least 1.");
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      requiredSkills,
      teamSize: Number(teamSize),
    });
  };

  return (
    <div
      className="profile-modal-overlay"
      onClick={onClose}
    >
      <div
        className="profile-edit-modal add-project-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="add-project-modal-heading">
          <div>
            <span className="add-project-eyebrow">
              CAMPFIRE
            </span>
            <h2>Create a Project</h2>
            <p>
              Share what you're building with the community.
            </p>
          </div>

          <button
            type="button"
            className="add-project-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form
          className="add-project-form"
          onSubmit={handleSubmit}
        >
          <label>
            Project Name
            <input
              type="text"
              placeholder="e.g. AI Study Assistant"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
            />
          </label>

          <label>
            Description
            <textarea
              placeholder="Tell people what your project is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={2000}
            />
          </label>

          <label>
            Required Skills
            <input
              type="text"
              placeholder="React, Node.js, MongoDB"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
            />
            <span className="add-project-hint">
              Separate skills using commas.
            </span>
          </label>

          <label>
            Team Size
            <input
              type="number"
              min="1"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
            />
          </label>

          {error && (
            <div className="profile-error-message">
              {error}
            </div>
          )}

          <div className="profile-modal-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={submitting}
            >
              {submitting
                ? "Creating..."
                : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProjectModal;
