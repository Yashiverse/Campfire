const express = require("express");
const { userProxy } = require("../services/userService");

const router = express.Router();

// Forward all /api/auth requests to User Service
router.use(userProxy);

module.exports = router;
