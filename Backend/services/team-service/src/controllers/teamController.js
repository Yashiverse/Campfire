const mongoose = require("mongoose");

const JoinRequest = require("../models/JoinRequest");
const Team = require("../models/Team");
const { getProjectById } = require("../services/projectService");
const {publishEvent} = require("../config/rabbitmq");

const sendJoinRequest = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { message } = req.body;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await getProjectById(projectId);

    if (project.status !== "open") {
      return res.status(400).json({
        message: "This project is not accepting join requests.",
      });
    }

    if (project.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "Project owner cannot send a join request.",
      });
    }

    const team = await Team.findOne({ projectId });

    if (
      team &&
      team.members.some(
        (member) => member.userId.toString() === req.user._id.toString()
      )
    ) {
      return res.status(400).json({
        message: "You are already a team member.",
      });
    }

    const existingRequest = await JoinRequest.findOne({
      projectId,
      requesterId: req.user._id,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "You already have a pending join request for this project.",
      });
    }

    const joinRequest = await JoinRequest.create({
      projectId,
      requesterId: req.user._id,
      message,
    });

    res.status(201).json({
      message: "Join request sent successfully.",
      joinRequest,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || "Failed to send join request.",
    });
  }
};

const getProjectJoinRequests = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await getProjectById(projectId);

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can view join requests.",
      });
    }

    const joinRequests = await JoinRequest.find({ projectId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: joinRequests.length,
      joinRequests,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || "Failed to fetch join requests.",
    });
  }
};

const getMyJoinRequests = async (req, res) => {
  try {
    const joinRequests = await JoinRequest.find({
      requesterId: req.user._id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: joinRequests.length,
      joinRequests,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your join requests.",
    });
  }
};

const acceptJoinRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid join request ID.",
      });
    }

    const joinRequest = await JoinRequest.findById(id);

    if (!joinRequest) {
      return res.status(404).json({
        message: "Join request not found.",
      });
    }

    if (joinRequest.status !== "pending") {
      return res.status(400).json({
        message: "This join request has already been reviewed.",
      });
    }

    const project = await getProjectById(joinRequest.projectId);

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can accept join requests.",
      });
    }

    let team = await Team.findOne({
      projectId: joinRequest.projectId,
    });

    if (!team) {
      team = await Team.create({
        projectId: joinRequest.projectId,
        members: [
          {
            userId: project.owner,
            role: "owner",
          },
        ],
      });
    }

    if (
      team.members.some(
        (member) =>
          member.userId.toString() === joinRequest.requesterId.toString()
      )
    ) {
      return res.status(400).json({
        message: "This user is already a team member.",
      });
    }

    if (team.members.length >= project.teamSize) {
      return res.status(400).json({
        message: "The project team is already full.",
      });
    }

    team.members.push({
      userId: joinRequest.requesterId,
      role: "member",
    });

    joinRequest.status = "accepted";
    joinRequest.reviewedBy = req.user._id;

    await team.save();
    await joinRequest.save();

    publishEvent("team.member.added", {
      event: "team.member.added",
      occurredAt: new Date().toISOString(),
      projectId: project._id.toString(),
      teamId: team._id.toString(),
      ownerId: req.user._id.toString(),
      memberId: joinRequest.requesterId.toString(),
      joinRequestId: joinRequest._id.toString(),
    });

    res.status(200).json({
      message: "Join request accepted successfully.",
      joinRequest,
      team,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || "Failed to accept join request.",
    });
  }
};

const rejectJoinRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid join request ID.",
      });
    }

    const joinRequest = await JoinRequest.findById(id);

    if (!joinRequest) {
      return res.status(404).json({
        message: "Join request not found.",
      });
    }

    if (joinRequest.status !== "pending") {
      return res.status(400).json({
        message: "This join request has already been reviewed.",
      });
    }

    const project = await getProjectById(joinRequest.projectId);

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can reject join requests.",
      });
    }

    joinRequest.status = "rejected";
    joinRequest.reviewedBy = req.user._id;

    await joinRequest.save();

    res.status(200).json({
      message: "Join request rejected.",
      joinRequest,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || "Failed to reject join request.",
    });
  }
};

const getProjectTeam = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await getProjectById(projectId);

    const team = await Team.findOne({ projectId });

    if (!team) {
      return res.status(200).json({
        projectId,
        members: [
          {
            userId: project.owner,
            role: "owner",
          },
        ],
      });
    }

    res.status(200).json({
      team,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || "Failed to fetch project team.",
    });
  }
};

module.exports = {
  sendJoinRequest,
  getProjectJoinRequests,
  getMyJoinRequests,
  acceptJoinRequest,
  rejectJoinRequest,
  getProjectTeam,
};