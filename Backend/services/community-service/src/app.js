const express = require("express");
const cors = require("cors");

const communityRoutes = require("./routes/communityRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Community Service is running.",
  });
});

// Community routes
app.use("/api/community", communityRoutes);

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to Campfire Community Service.",
  });
});

module.exports = app;