const express = require("express");
const { projectProxy } = require("../services/projectService");

const router = express.Router();

// Forward all /api/projects requests to Project Service
router.use(projectProxy);

module.exports = router;
