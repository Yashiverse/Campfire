const mongoose = require("mongoose");
const Project = require("../models/Project");
const { redisClient } = require("../config/redis");

const createProject = async (req, res) => {
  try {
    const { title, description, requiredSkills, teamSize } = req.body;

    if (!title || !description || !requiredSkills || !teamSize) {
      return res.status(400).json({
        message:
          "Title, description, required skills, and team size are required.",
      });
    }

    if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
      return res.status(400).json({
        message: "Required skills must be a non-empty array.",
      });
    }

    if (teamSize < 1) {
      return res.status(400).json({
        message: "Team size must be at least 1.",
      });
    }

    const project = await Project.create({
      title,
      description,
      requiredSkills,
      teamSize,
      owner: req.user._id,
      teamMembers: [
        {
          user: req.user._id,
          role: "owner",
        },
      ],
    });
    
    await redisClient.del("projects:all");

    res.status(201).json({
      message: "Project created successfully.",
      project,
    });
  } catch (error) {
    res.status(500).json({
      message: "Project creation failed.",
      error: error.message,
    });
  }
};

const getAllProjects = async (req, res) => {
  try {
    const cacheKey = "projects:all";

    const cachedProjects = await redisClient.get(cacheKey);

    if (cachedProjects) {
      console.log("Projects returned from Redis cache");

      return res.status(200).json({
        projects: JSON.parse(cachedProjects),
      });
    }

    console.log("Projects returned from MongoDB");

    const projects = await Project.find().sort({ createdAt: -1 });

    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(projects)
    );

    res.status(200).json({ projects });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch projects.",
      error: error.message,
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const cacheKey = `project:${id}`;

    const cachedProject = await redisClient.get(cacheKey);

    if (cachedProject) {
      console.log("Single project returned from Redis cache");

      return res.status(200).json({
        project: JSON.parse(cachedProject),
      });
    }

    console.log("Single project returned from MongoDB");

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(project)
    );

    res.status(200).json({ project });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch project.",
      error: error.message,
    });
  }
};

const updateProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to update this project.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "requiredSkills",
      "teamSize",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }

    if (
      req.body.requiredSkills !== undefined &&
      (!Array.isArray(req.body.requiredSkills) ||
        req.body.requiredSkills.length === 0)
    ) {
      return res.status(400).json({
        message: "Required skills must be a non-empty array.",
      });
    }

    if (req.body.teamSize !== undefined && req.body.teamSize < 1) {
      return res.status(400).json({
        message: "Team size must be at least 1.",
      });
    }

    if (
      req.body.status !== undefined &&
      !["open", "closed"].includes(req.body.status)
    ) {
      return res.status(400).json({
        message: "Status must be either open or closed.",
      });
    }

    await project.save();

    await redisClient.del("projects:all");
    await redisClient.del(`project:${project._id}`);

    res.status(200).json({
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    res.status(500).json({
      message: "Project update failed.",
      error: error.message,
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to delete this project.",
      });
    }

    await project.deleteOne();

    await redisClient.del("projects:all");
    await redisClient.del(`project:${req.params.id}`);

    res.status(200).json({
      message: "Project deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Project deletion failed.",
      error: error.message,
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};