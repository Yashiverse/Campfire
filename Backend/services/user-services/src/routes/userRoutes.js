const express = require("express");

const protect = require("../middleware/authMiddleware");
const {
  getMyProfile,
  updateMyProfile,
  changePassword,
} = require("../controllers/userController");

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;