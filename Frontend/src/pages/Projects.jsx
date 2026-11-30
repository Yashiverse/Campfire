
import '../style/project.css';
import Navbar from '../components/landing/Navbar';
import React, { useState, useEffect } from "react";
import api from "../api/api";

const mapBackendProject = (project) => {
  const skills = project.requiredSkills || [];

  const normalizedSkills = skills.map((s) => String(s).toLowerCase());

  const category = normalizedSkills.some((s) =>
    ["python", "machine learning", "ai", "tensorflow", "pytorch"].includes(s)
  )
    ? "AI / ML"
    : normalizedSkills.some((s) =>
        ["figma", "ui/ux", "ui design", "design"].includes(s)
      )
    ? "Design"
    : normalizedSkills.some((s) =>
        ["flutter", "android", "ios"].includes(s)
      )
    ? "App Development"
    : "Web Development";

  const owner = project.owner;

  return {
    id: project._id || project.id,
    title: project.title,
    category,
    description: project.description || "",
    fullDescription: project.description || "",
    creator: owner?.name || owner?.username || "Project Owner",
    initials: (owner?.name || owner?.username || "PO")
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    color: "#D9B78A",
    tags: skills,
    members: project.teamMembers?.length || 0,
    teamSize: project.teamSize || 0,
    lookingFor: [],
    status: project.status === "open" ? "Open for Collaboration" : project.status,
    featured: false,
    ownerId: owner?._id || owner?.id || owner,
    teamMembers: project.teamMembers || [],
    raw: project,
  };
};

const categories = [
  "All Projects",
  "Web Development",
  "AI / ML",
  "Design",
  "App Development",
];

const getCurrentUserId = () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) return null;

    const payload = JSON.parse(atob(token.split(".")[1]));

    return (
      payload.userId ||
      payload.id ||
      payload._id ||
      payload.user?.id ||
      payload.user?._id ||
      null
    );
  } catch {
    return null;
  }
};

const normalizeId = (value) => {
  if (!value) return null;

  if (typeof value === "object") {
    return value._id || value.id || null;
  }

  return value;
};

function Projects() {
  const [projectsData, setProjectsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [selectedProject, setSelectedProject] = useState(null);

  // Join request states
  const [joinStatuses, setJoinStatuses] = useState({});
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  // Create project states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    requiredSkills: "",
    teamSize: 4,
  });

  // Edit project states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");

  const [editProject, setEditProject] = useState({
    title: "",
    description: "",
    requiredSkills: "",
    teamSize: 4,
  });

  // Delete state
  const [deleting, setDeleting] = useState(false);

  const currentUserId = getCurrentUserId();

  // Fetch projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/projects");

      const projects = response.data.projects || [];

      setProjectsData(projects.map(mapBackendProject));
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch current user's join requests
  const fetchMyJoinRequests = async () => {
    try {
      const response = await api.get("/join-requests/me");

      const requests =
        response.data.joinRequests ||
        response.data.requests ||
        response.data ||
        [];

      if (!Array.isArray(requests)) return;

      const statusMap = {};

      requests.forEach((request) => {
        const projectId =
          request.projectId?._id ||
          request.projectId?.id ||
          request.project?._id ||
          request.project?.id ||
          request.projectId ||
          request.project;

        if (projectId) {
          statusMap[String(projectId)] = request.status;
        }
      });

      setJoinStatuses(statusMap);
    } catch (err) {
      console.error("Failed to fetch join requests:", err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchMyJoinRequests();
  }, []);

  // Filters
  const filteredProjects = projectsData.filter((project) => {
    const matchesCategory =
      activeCategory === "All Projects" ||
      project.category === activeCategory;

    const searchableText = [
      project.title,
      project.description,
      project.category,
      project.creator,
      ...project.tags,
      ...project.lookingFor,
    ]
      .join(" ")
      .toLowerCase();

    return matchesCategory && searchableText.includes(search.toLowerCase());
  });

  // Open details modal
  const openProject = (project) => {
    setSelectedProject(project);
    setJoinError("");
  };

  // Close details modal
  const closeProject = () => {
    setSelectedProject(null);
    setJoinError("");
  };

  // Check owner
  const isOwner = (project) => {
    return (
      normalizeId(project.ownerId) &&
      String(normalizeId(project.ownerId)) ===
        String(normalizeId(currentUserId))
    );
  };

  // Check whether user is already a member
  const isMember = (project) => {
    return project.teamMembers?.some(
      (member) =>
        String(normalizeId(member)) === String(normalizeId(currentUserId))
    );
  };

  // Create project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setCreateError("");

      const payload = {
        title: newProject.title.trim(),
        description: newProject.description.trim(),
        requiredSkills: newProject.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        teamSize: Number(newProject.teamSize),
      };

      const response = await api.post("/projects", payload);

      const createdProject = response.data.project || response.data;

      const mapped = mapBackendProject(createdProject);

      setProjectsData((prev) => [mapped, ...prev]);

      setShowCreateModal(false);

      setNewProject({
        title: "",
        description: "",
        requiredSkills: "",
        teamSize: 4,
      });
    } catch (err) {
      console.error(err);
      setCreateError(
        err.response?.data?.message || "Failed to create project."
      );
    } finally {
      setCreating(false);
    }
  };

  // Open edit modal
  const handleOpenEdit = (project) => {
    setEditingProject(project);
    setEditError("");

    setEditProject({
      title: project.title,
      description: project.description,
      requiredSkills: project.tags.join(", "),
      teamSize: project.teamSize,
    });

    setShowEditModal(true);
  };

  // Update project
  const handleEditProject = async (e) => {
    e.preventDefault();

    if (!editingProject) return;

    if (Number(editProject.teamSize) < editingProject.members) {
      setEditError(
        "Team size cannot be smaller than the number of existing members."
      );
      return;
    }

    try {
      setEditing(true);
      setEditError("");

      const payload = {
        title: editProject.title.trim(),
        description: editProject.description.trim(),
        requiredSkills: editProject.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        teamSize: Number(editProject.teamSize),
      };

      const response = await api.put(
        `/projects/${editingProject.id}`,
        payload
      );

      const updatedProject = response.data.project || response.data;

      const mapped = mapBackendProject(updatedProject);

      setProjectsData((prev) =>
        prev.map((p) =>
          p.id === editingProject.id ? mapped : p
        )
      );

      setSelectedProject(mapped);
      setShowEditModal(false);
      setEditingProject(null);
    } catch (err) {
      console.error(err);
      setEditError(
        err.response?.data?.message || "Failed to update project."
      );
    } finally {
      setEditing(false);
    }
  };

  // Delete project
  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await api.delete(`/projects/${project.id}`);

      setProjectsData((prev) =>
        prev.filter((p) => p.id !== project.id)
      );

      setSelectedProject(null);
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message || "Failed to delete project."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Request to join project
  const handleJoinProject = async (project) => {
    if (isOwner(project)) {
      setJoinError("You cannot request to join your own project.");
      return;
    }

    if (isMember(project)) {
      setJoinError("You are already a member of this project.");
      return;
    }

    if (project.members >= project.teamSize) {
      setJoinError("This team is already full.");
      return;
    }

    try {
      setJoining(true);
      setJoinError("");

      await api.post(`/join-requests/projects/${project.id}`, {
        message: "I'd love to contribute to this project.",
      });

      setJoinStatuses((prev) => ({
        ...prev,
        [project.id]: "pending",
      }));
    } catch (err) {
      console.error(err);

      setJoinError(
        err.response?.data?.message ||
          "Unable to send join request. Please try again."
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <main className="projects-page">
      <Navbar />

      {/* Header */}
      <section className="projects-intro">
        <div className="projects-intro-top">
          <span className="projects-eyebrow">
            <span className="projects-eyebrow-dot" />
            THE COLLABORATION HUB
          </span>
        </div>

        <div className="projects-heading-row">
          <div>
            <h1>
              Find your next
              <br />
              <span>big idea.</span>
            </h1>
          </div>

          <p className="projects-intro-description">
            Discover projects worth building. Find people worth
            building them with. Your next collaboration starts here.
          </p>
        </div>

        {/* Search */}
        <div className="projects-search-wrapper">
          <span className="projects-search-icon">
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="10.8" cy="10.8" r="7.2" />
              <path d="m16 16 5 5" />
            </svg>
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, skills, technologies..."
            aria-label="Search projects"
          />

          {search && (
            <button
              type="button"
              className="projects-clear-search"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {/* Project Discovery */}
      <section className="projects-discovery">
        <div className="projects-discovery-header">
          <div>
            <span className="projects-section-label">EXPLORE</span>
            <h2>Projects to discover</h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span className="projects-result-count">
              {loading ? "Loading..." : `${filteredProjects.length} projects`}
            </span>

            <button
              type="button"
              className="project-view-button"
              onClick={() => {
                setCreateError("");
                setShowCreateModal(true);
              }}
            >
              + Create Project
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="projects-filter-list">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`projects-filter ${
                activeCategory === category ? "active" : ""
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Cards */}
        {loading ? (
          <div className="projects-empty">
            <h3>Loading projects...</h3>
            <p>Finding projects worth building.</p>
          </div>
        ) : error ? (
          <div className="projects-empty">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button type="button" onClick={fetchProjects}>
              Retry
            </button>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article className="project-card" key={project.id}>
                <div className="project-card-top">
                  <span className="project-category">
                    {project.category}
                  </span>
                </div>

                <div className="project-card-body">
                  <h3>{project.title}</h3>

                  <p className="project-card-description">
                    {project.description}
                  </p>

                  <div className="project-tags">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span key={tag} className="project-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="project-card-team">
                  <div className="project-creator">
                    <div
                      className="project-avatar"
                      style={{ backgroundColor: project.color }}
                    >
                      {project.initials}
                    </div>

                    <div className="project-creator-info">
                      <span className="project-creator-label">
                        PROJECT BY
                      </span>
                      <span className="project-creator-name">
                        {project.creator}
                      </span>
                    </div>
                  </div>

                  <span className="project-member-count">
                    {project.members} members
                  </span>
                </div>

                <div className="project-card-footer">
                  <div className="project-openings">
                    <span className="project-openings-dot" />
                    <span>
                      {project.teamSize > project.members
                        ? `${project.teamSize - project.members} spots`
                        : "Team full"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="project-view-button"
                    onClick={() => openProject(project)}
                  >
                    View Project <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="projects-empty">
            <span className="projects-empty-icon">⌕</span>
            <h3>No projects found</h3>
            <p>
              Try another keyword or category. There might be something
              waiting for you.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All Projects");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="projects-footer">
        <div className="projects-footer-brand">
          <span className="projects-brand-mark">✳</span>
          Campfire
        </div>

        <p>Good things happen when people build together.</p>

        <span className="projects-footer-copy">© 2026 Campfire</span>
      </footer>

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="project-modal-overlay" onClick={closeProject}>
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="project-modal-close"
              type="button"
              onClick={closeProject}
              aria-label="Close project details"
            >
              ×
            </button>

            <div className="project-modal-category">
              {selectedProject.category}
            </div>

            <h2>{selectedProject.title}</h2>

            <p className="project-modal-description">
              {selectedProject.fullDescription}
            </p>

            <div className="project-modal-creator">
              <div
                className="project-avatar project-modal-avatar"
                style={{ backgroundColor: selectedProject.color }}
              >
                {selectedProject.initials}
              </div>

              <div>
                <span className="project-creator-label">PROJECT LEAD</span>
                <span className="project-creator-name">
                  {selectedProject.creator}
                </span>
              </div>
            </div>

            <div className="project-modal-section">
              <h4>Tech stack & skills</h4>

              <div className="project-tags">
                {selectedProject.tags.map((tag) => (
                  <span className="project-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="project-modal-section">
              <h4>Team members</h4>
              <p>
                {selectedProject.members} joined
                {selectedProject.teamSize
                  ? ` / ${selectedProject.teamSize} total spots`
                  : ""}
              </p>
            </div>

            <div className="project-modal-meta">
              <div>
                <span className="project-creator-label">TEAM SIZE</span>
                <strong>{selectedProject.teamSize} people</strong>
              </div>

              <div>
                <span className="project-creator-label">STATUS</span>
                <strong>{selectedProject.status}</strong>
              </div>
            </div>

            {/* Owner Controls */}
            {isOwner(selectedProject) ? (
              <div className="project-owner-actions">
                <button
                  type="button"
                  className="project-request-button"
                  onClick={() => handleOpenEdit(selectedProject)}
                >
                  Edit Project
                </button>

                <button
                  type="button"
                  className="project-delete-button"
                  onClick={() => handleDeleteProject(selectedProject)}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete Project"}
                </button>
              </div>
            ) : (
              <>
                <button
                  className={`project-request-button ${
                    joinStatuses[selectedProject.id] === "pending"
                      ? "requested"
                      : ""
                  }`}
                  type="button"
                  onClick={() => handleJoinProject(selectedProject)}
                  disabled={
                    joining ||
                    joinStatuses[selectedProject.id] === "pending" ||
                    joinStatuses[selectedProject.id] === "accepted" ||
                    isMember(selectedProject) ||
                    selectedProject.members >= selectedProject.teamSize
                  }
                >
                  {joining
                    ? "Sending Request..."
                    : isMember(selectedProject) ||
                      joinStatuses[selectedProject.id] === "accepted"
                    ? "Already a Member ✓"
                    : joinStatuses[selectedProject.id] === "pending"
                    ? "Request Pending ✓"
                    : selectedProject.members >= selectedProject.teamSize
                    ? "Team Full"
                    : "Request to Join →"}
                </button>

                {joinStatuses[selectedProject.id] === "pending" && (
                  <p className="project-request-feedback">
                    Your join request has been sent and is awaiting approval.
                  </p>
                )}

                {joinStatuses[selectedProject.id] === "accepted" && (
                  <p className="project-request-feedback">
                    Your request was accepted. You are part of this team!
                  </p>
                )}

                {joinError && (
                  <p className="project-request-feedback">{joinError}</p>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {showEditModal && editingProject && (
        <div
          className="project-modal-overlay"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="project-modal-close"
              type="button"
              onClick={() => setShowEditModal(false)}
            >
              ×
            </button>

            <div className="project-modal-category">
              EDIT COLLABORATION
            </div>

            <h2>Edit Project</h2>

            <form onSubmit={handleEditProject}>
              <div className="create-form-section">
                <label htmlFor="editProjectTitle">Project Title</label>
                <input
                  id="editProjectTitle"
                  type="text"
                  value={editProject.title}
                  onChange={(e) =>
                    setEditProject((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="create-form-section">
                <label htmlFor="editProjectDescription">Description</label>
                <textarea
                  id="editProjectDescription"
                  rows={4}
                  value={editProject.description}
                  onChange={(e) =>
                    setEditProject((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="create-form-section">
                <label htmlFor="editProjectSkills">Required Skills</label>
                <input
                  id="editProjectSkills"
                  type="text"
                  value={editProject.requiredSkills}
                  onChange={(e) =>
                    setEditProject((prev) => ({
                      ...prev,
                      requiredSkills: e.target.value,
                    }))
                  }
                  required
                />
                <small>Separate skills using commas.</small>
              </div>

              <div className="create-form-section">
                <label htmlFor="editProjectTeamSize">Maximum Team Size</label>
                <input
                  id="editProjectTeamSize"
                  type="number"
                  min="1"
                  value={editProject.teamSize}
                  onChange={(e) =>
                    setEditProject((prev) => ({
                      ...prev,
                      teamSize: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              {editError && (
                <p className="project-request-feedback">{editError}</p>
              )}

              <button
                type="submit"
                className="project-request-button"
                disabled={editing}
              >
                {editing ? "Saving..." : "Save Changes →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div
          className="project-modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="project-modal-close"
              type="button"
              onClick={() => setShowCreateModal(false)}
            >
              ×
            </button>

            <div className="project-modal-category">
              NEW COLLABORATION
            </div>

            <h2>Create a Project</h2>

            <form onSubmit={handleCreateProject}>
              <div className="create-form-section">
                <label htmlFor="projectTitle">Project Title</label>
                <input
                  id="projectTitle"
                  type="text"
                  value={newProject.title}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Give your project a name"
                  required
                />
              </div>

              <div className="create-form-section">
                <label htmlFor="projectDescription">Description</label>
                <textarea
                  id="projectDescription"
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="What are you building?"
                  rows={4}
                  required
                />
              </div>

              <div className="create-form-section">
                <label htmlFor="projectSkills">Required Skills</label>
                <input
                  id="projectSkills"
                  type="text"
                  value={newProject.requiredSkills}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      requiredSkills: e.target.value,
                    }))
                  }
                  placeholder="React, Node.js, MongoDB"
                  required
                />
                <small>Separate skills using commas.</small>
              </div>

              <div className="create-form-section">
                <label htmlFor="projectTeamSize">Maximum Team Size</label>
                <input
                  id="projectTeamSize"
                  type="number"
                  min="1"
                  value={newProject.teamSize}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      teamSize: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              {createError && (
                <p className="project-request-feedback">
                  {createError}
                </p>
              )}

              <button
                type="submit"
                className="project-request-button"
                disabled={creating}
              >
                {creating ? "Creating..." : "Create Project →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Projects;
