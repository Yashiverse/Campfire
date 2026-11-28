import React from "react";
import { Link } from "react-router-dom";

function ProjectCard({ project }) {
  const {
    title,
    description,
    category,
    skills = [],
    openRoles = "Collaborators Wanted",
    author = "Campfire Creator",
    teamSize = "2-4 spots",
  } = project;

  return (
    <div className="project-card">
      <div className="project-card-badge-row">
        <span className="project-category-badge">{category}</span>
        <span className="project-team-spots">{teamSize}</span>
      </div>

      <h3 className="project-title">{title}</h3>
      <p className="project-description">{description}</p>

      {/* Required Skills Tags */}
      <div className="project-skills-list">
        {skills.map((skill) => (
          <span key={skill} className="project-skill-tag">
            {skill}
          </span>
        ))}
      </div>

      {/* Open Roles Needed */}
      <div className="project-roles-box">
        <span className="roles-icon">👥</span>
        <div className="roles-info">
          <span className="roles-label">Looking for:</span>
          <span className="roles-text">{openRoles}</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="project-card-footer">
        <span className="project-author">By {author}</span>
        <Link to="/projects" className="btn-view-project">
          <span>View Project</span>
          <span className="btn-arrow">→</span>
        </Link>
      </div>
    </div>
  );
}

export default ProjectCard;
