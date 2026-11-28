const express = require("express");

const protect = require("../middleware/authMiddleware");
const {
  sendJoinRequest,
  getProjectJoinRequests,
  getMyJoinRequests,
  acceptJoinRequest,
  rejectJoinRequest,
} = require("../controllers/teamController");

const router = express.Router();

router.post("/projects/:projectId", protect, sendJoinRequest);

router.get("/project/:projectId", protect, getProjectJoinRequests);

router.get("/me", protect, getMyJoinRequests);

router.patch("/:id/accept", protect, acceptJoinRequest);

router.patch("/:id/reject", protect, rejectJoinRequest);

module.exports = router;