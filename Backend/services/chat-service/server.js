require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const connectDB = require("./src/config/db");
const messageRoutes = require("./src/routes/messageRoutes");
const { createMessage } = require("./src/services/messageService");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5006;

app.use(cors());
app.use(express.json());

app.use("/api/messages", messageRoutes);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

connectDB();

// Health check
app.get("/", (req, res) => {
  res.json({
    service: "Campfire Chat Service",
    status: "running",
  });
});

// Socket authentication
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication token missing"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId =
      decoded._id || decoded.id || decoded.userId || decoded.sub;

    if (!userId) {
      return next(new Error("Invalid token payload"));
    }

    socket.userId = userId.toString();

    next();
  } catch (error) {
    next(new Error("Authentication failed"));
  }
});

// Check project membership
const verifyProjectMembership = async (projectId, userId) => {
  const response = await axios.get(
    `${process.env.TEAM_SERVICE_URL}/api/teams/project/${projectId}`,
    { timeout: 5000 }
  );

  const teamData = response.data.team || response.data;
  const members = teamData.members || [];

  return members.some(
    (member) => member.userId?.toString() === userId.toString()
  );
};

// Socket connections
io.on("connection", (socket) => {
  console.log("Authenticated user connected:", socket.userId);

  // Join a project chat room
  socket.on("join_project", async (projectId) => {
    try {
      if (!mongoose.isValidObjectId(projectId)) {
        return socket.emit("chat_error", "Invalid project ID");
      }

      const isMember = await verifyProjectMembership(
        projectId,
        socket.userId
      );

      if (!isMember) {
        return socket.emit(
          "chat_error",
          "You are not a member of this project"
        );
      }

      const room = `project_${projectId}`;

      socket.join(room);

      socket.emit("joined_project", {
        projectId,
        message: "Joined project chat",
      });

      console.log(`${socket.userId} joined ${room}`);
    } catch (error) {
      console.error("Room join failed:", error.message);

      socket.emit("chat_error", "Unable to join project chat");
    }
  });

  // Send a real-time message
  socket.on("send_message", async (data) => {
    try {
      const { projectId, content } = data || {};

      if (!mongoose.isValidObjectId(projectId)) {
        return socket.emit("chat_error", "Invalid project ID");
      }

      if (!content || !content.trim()) {
        return socket.emit("chat_error", "Message cannot be empty");
      }

      if (content.trim().length > 2000) {
        return socket.emit(
          "chat_error",
          "Message cannot exceed 2000 characters"
        );
      }

      const room = `project_${projectId}`;

      // Must already be authorized to join this room
      if (!socket.rooms.has(room)) {
        return socket.emit(
          "chat_error",
          "Join the project chat before sending messages"
        );
      }

      // Recheck membership
      const isMember = await verifyProjectMembership(
        projectId,
        socket.userId
      );

      if (!isMember) {
        socket.leave(room);

        return socket.emit(
          "chat_error",
          "Project membership verification failed"
        );
      }

      // Save message in MongoDB
      const message = await createMessage(
        projectId,
        socket.userId,
        content
      );

      // Broadcast to everyone in this project room
      io.to(room).emit("new_message", message);
    } catch (error) {
      console.error("Message sending failed:", error.message);

      socket.emit("chat_error", "Failed to send message");
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
  });
});

server.listen(PORT, () => {
  console.log(`Chat Service running on port ${PORT}`);
});