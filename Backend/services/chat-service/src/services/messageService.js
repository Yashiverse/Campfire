const Message = require("../models/Message");

// Fetch latest 50 messages for a project
const fetchProjectMessages = async (projectId) => {
  const messages = await Message.find({ projectId })
    .sort({ createdAt: -1 })
    .limit(50);

  return messages.reverse();
};

// Create a new project message
const createMessage = async (projectId, senderId, content) => {
  return await Message.create({
    projectId,
    senderId,
    content: content.trim(),
  });
};

module.exports = {
  fetchProjectMessages,
  createMessage,
};