
import React from "react";

function ProfileProjects({ projects = [], onAddProject }) {
  return (
    <section className="profile-panel profile-projects-panel">
      <div className="profile-projects-heading">
        <div className="profile-section-heading">
          <h3>Projects</h3>
        </div>

        <button
          className="profile-add-project-button"
          onClick={onAddProject}
          type="button"
        >
          <span>+</span> Add Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="profile-activity-empty">
          <p>
            You haven't created any projects yet.
          </p>
          <p>
            Start building something and share it with the Campfire community!
          </p>
        </div>
      ) : (
        <div className="profile-project-list">
          {projects.map((project, index) => (
            <article
              className="profile-project-card"
              key={project._id || project.id || index}
            >
              <div className="profile-project-info">
                <div className="profile-project-title-row">
                  <h4>{project.title || project.name}</h4>

                  <span className="project-status">
                    {project.status || "open"}
                  </span>
                </div>

                <p>
                  {project.description ||
                    "No project description available."}
                </p>

                {Array.isArray(project.requiredSkills) &&
                  project.requiredSkills.length > 0 && (
                    <div className="profile-skills-list">
                      {project.requiredSkills.map((skill, i) => (
                        <span
                          key={i}
                          className="profile-skill-tag"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                <div className="profile-project-meta">
                  {project.teamSize && (
                    <span>
                      Team size: {project.teamSize}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ProfileProjects;
