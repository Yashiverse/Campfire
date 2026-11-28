
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileAbout from "../components/profile/ProfileAbout";
import ProfileDetails from "../components/profile/ProfileDetails";
import ProfileSkills from "../components/profile/ProfileSkills";
import ProfileProjects from "../components/profile/ProfileProjects";
import ProfileEditModal from "../components/profile/ProfileEditModal";
import AddProjectModal from "../components/profile/AddProjectModal";

import "../style/profile.css";
import Navbar from "../components/landing/Navbar";

const PROFILE_ENDPOINT = "/users/me";

const initialProfile = {
  fullName: "",
  username: "",
  headline: "",
  bio: "",
  location: "",
  availability: "",
  avatar: "",
  skills: [],
  lookingFor: [],
  education: "",
  college: "",
  github: "",
  linkedin: "",
  portfolio: "",
};

function ProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialProfile);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);

  // Convert backend user into frontend profile structure
  const mapBackendProfile = (user) => ({
    fullName: user?.name || "",
    username: user?.username || "",
    headline: user?.headline || "",
    bio: user?.bio || "",
    location: user?.location || "",
    availability: user?.availability || "",
    avatar: user?.profileImage || "",
    skills: Array.isArray(user?.skills) ? user.skills : [],
    lookingFor: Array.isArray(user?.lookingFor)
      ? user.lookingFor
      : [],
    education: user?.education || "",
    college: user?.college || "",
    github: user?.githubUrl || "",
    linkedin: user?.linkedinUrl || "",
    portfolio: user?.portfolio || "",
  });

  // Fetch projects belonging to this user
  const fetchUserProjects = async (userId) => {
    try {
      const response = await api.get("/projects");

      const allProjects = response.data?.projects || [];

      const userProjects = allProjects.filter((project) => {
        // Owner check
        const ownerId =
          typeof project.owner === "object"
            ? project.owner?._id
            : project.owner;

        const isOwner = String(ownerId) === String(userId);

        // Team member check
        const isTeamMember = project.teamMembers?.some((member) => {
          const memberId =
            typeof member.user === "object"
              ? member.user?._id
              : member.user;

          return String(memberId) === String(userId);
        });

        return isOwner || isTeamMember;
      });

      setProjects(userProjects);
    } catch (err) {
      console.error("Project fetch error:", err);
      setProjects([]);
    }
  };

  // Fetch profile and projects
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(PROFILE_ENDPOINT);

        const user = response.data?.user || response.data;

        setProfile(mapBackendProfile(user));

        const userId = user?._id || user?.id;

        if (userId) {
          await fetchUserProjects(userId);
        }
      } catch (err) {
        console.error("Profile fetch error:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load your profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Save profile
  const handleSaveProfile = async (updatedProfile) => {
    try {
      setSaving(true);
      setError("");

      const payload = {
        name: updatedProfile.fullName,
        username: updatedProfile.username,
        bio: updatedProfile.bio,
        skills: updatedProfile.skills,
        githubUrl: updatedProfile.github,
        linkedinUrl: updatedProfile.linkedin,
        profileImage: updatedProfile.avatar,
      };

      const response = await api.put(PROFILE_ENDPOINT, payload);

      const returnedUser = response.data?.user || response.data;

      const updatedFromBackend = mapBackendProfile(returnedUser);

      const finalProfile = {
        ...updatedProfile,
        ...updatedFromBackend,
        headline: updatedProfile.headline,
        location: updatedProfile.location,
        availability: updatedProfile.availability,
        lookingFor: updatedProfile.lookingFor,
        education: updatedProfile.education,
        college: updatedProfile.college,
        portfolio: updatedProfile.portfolio,
      };

      setProfile(finalProfile);
      setIsEditOpen(false);
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Create project
  const handleCreateProject = async (projectData) => {
    try {
      setCreatingProject(true);
      setError("");

      await api.post("/projects", projectData);

      // Refresh actual projects after creation
      const userId =
        profile._id ||
        localStorage.getItem("userId");

      // Get the current user again to reliably get their ID
      const profileResponse = await api.get(PROFILE_ENDPOINT);

      const user = profileResponse.data?.user || profileResponse.data;

      if (user?._id || user?.id) {
        await fetchUserProjects(user._id || user.id);
      } else if (userId) {
        await fetchUserProjects(userId);
      }

      setIsAddProjectOpen(false);
    } catch (err) {
      console.error("Project creation error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to create project. Please try again."
      );
    } finally {
      setCreatingProject(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="profile-page">
        <Navbar />
        <div className="profile-main-container">
          <div className="profile-activity-empty">
            <p>Loading your Campfire profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Navbar />
      <main className="profile-main-container">

        {/* Error */}
        {error && (
          <div className="profile-error-message">
            {error}
          </div>
        )}

        {/* Profile Header */}
        <ProfileHeader
          profile={profile}
          onEdit={() => setIsEditOpen(true)}
        />

        {/* Main Profile Layout */}
        <div className="profile-content-grid">

          {/* Left Sidebar */}
          <aside className="profile-sidebar">
            <ProfileAbout bio={profile.bio} />

            <ProfileSkills
              skills={profile.skills}
              lookingFor={profile.lookingFor}
            />

            <ProfileDetails
              location={profile.location}
              availability={profile.availability}
              education={profile.education}
              college={profile.college}
              github={profile.github}
              linkedin={profile.linkedin}
              portfolio={profile.portfolio}
            />
          </aside>

          {/* Right Content */}
          <div className="profile-projects-column">

            <ProfileProjects
              projects={projects}
              onAddProject={() => setIsAddProjectOpen(true)}
            />

            {/* Activity */}
            <section className="profile-panel">
              <h3 className="profile-section-heading">
                Activity
              </h3>

              <div className="profile-activity-empty">
                <p>
                  Your Campfire activity will appear here.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProfile}
        />
      )}

      {/* Add Project Modal */}
      {isAddProjectOpen && (
        <AddProjectModal
          onClose={() => setIsAddProjectOpen(false)}
          onSubmit={handleCreateProject}
          submitting={creatingProject}
        />
      )}
    </div>
  );
}

export default ProfilePage;
