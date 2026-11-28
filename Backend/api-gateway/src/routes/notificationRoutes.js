const express = require("express");
const { notificationProxy } = require("../services/notificationService");

const router = express.Router();

// Forward all /api/notifications requests to Notification Service
router.use(notificationProxy);

module.exports = router;
