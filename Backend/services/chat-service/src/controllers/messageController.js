const mongoose = require("mongoose");
const {
  fetchProjectMessages,
  createMessage,
} = require("../services/messageService");

// Fetch messages for a project
const getProjectMessages = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const messages = await fetchProjectMessages(projectId);

    res.status(200).json({
      messages,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch messages.",
      error: error.message,
    });
  }
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty.",
      });
    }

    if (content.trim().length > 2000) {
      return res.status(400).json({
        message: "Message cannot exceed 2000 characters.",
      });
    }

    const message = await createMessage(
      projectId,
      req.user._id,
      content
    );

    res.status(201).json({
      message: "Message sent successfully.",
      data: message,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to send message.",
      error: error.message,
    });
  }
};

module.exports = {
  getProjectMessages,
  sendMessage,
};