const express = require("express");
const { communityProxy } = require("../services/communityService");

const router = express.Router();

// Forward all /api/community requests to Community Service
router.use(communityProxy);

module.exports = router;