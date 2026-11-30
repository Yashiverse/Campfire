const express = require("express");
const cors = require("cors");

const loggerMiddleware = require("./middleware/loggerMiddleware");
const { errorMiddleware } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const teamRoutes = require("./routes/teamRoutes");
const joinRequestRoutes = require("./routes/joinRequestRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const communityRoutes = require("./routes/communityRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(loggerMiddleware);

app.get("/", (req, res) => {
  res.json({
    message: "Campfire API Gateway is running in development mode",
  });
});

// Auth and User Service
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Project Service
app.use("/api/projects", projectRoutes);

// Team Service
app.use("/api/teams", teamRoutes);
app.use("/api/join-requests", joinRequestRoutes);

// Notification Service
app.use("/api/notifications", notificationRoutes);

// Community Service
app.use("/api/community", communityRoutes);

// Chat Service
app.use("/api/messages", chatRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found on API Gateway`,
  });
});

// Global error handling middleware
app.use(errorMiddleware);

module.exports = app;