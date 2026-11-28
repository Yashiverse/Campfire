const express = require("express");

const protect = require("../middleware/authMiddleware");
const requireProjectMember = require("../middleware/projectMemberMiddleware");

const {
  getProjectMessages,
  sendMessage,
} = require("../controllers/messageController");

const router = express.Router();

// Only authenticated project team members
router.get("/:projectId", protect, requireProjectMember, getProjectMessages);
router.post("/:projectId", protect, requireProjectMember, sendMessage);

module.exports = router;