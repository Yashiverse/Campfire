const express = require("express");
const cors = require("cors");

const joinRequestRoutes = require("./routes/joinRequestRoutes");
const teamRoutes = require("./routes/teamRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/join-requests", joinRequestRoutes);
app.use("/api/teams", teamRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Campfire Team Service is running" });
});

module.exports = app;