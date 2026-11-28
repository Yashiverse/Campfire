const express = require("express");

const {
  registerUser,
  loginUser,
  socialLogin,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/social-login", socialLogin);

module.exports = router;