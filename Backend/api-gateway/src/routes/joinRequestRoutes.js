const express = require("express");
const { teamProxy } = require("../services/teamService");

const router = express.Router();

// Forward all /api/join-requests requests to Team Service
router.use(teamProxy);

module.exports = router;
