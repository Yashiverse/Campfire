const express = require("express");

const {
  getProjectTeam,
} = require("../controllers/teamController");

const router = express.Router();

// Public: anyone can view a project's team
router.get("/project/:projectId", getProjectTeam);

module.exports = router;