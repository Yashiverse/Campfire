const express = require("express");
const router = express.Router();

const chatService = require("../services/chatService");

router.use("/", chatService);

module.exports = router;