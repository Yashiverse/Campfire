const axios = require("axios");

const requireProjectMember = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: "User authentication required.",
      });
    }

    const teamServiceURL = process.env.TEAM_SERVICE_URL;

    if (!teamServiceURL) {
      return res.status(500).json({
        message: "Team Service URL is not configured.",
      });
    }

    const response = await axios.get(
      `${teamServiceURL}/api/teams/project/${projectId}`,
      { timeout: 5000 }
    );

    // Team Service may return { team: {...} } or { members: [...] }
    const teamData = response.data.team || response.data;
    const members = teamData.members || [];

    const isMember = members.some(
      (member) => member.userId?.toString() === userId.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this project's team.",
      });
    }

    next();
  } catch (error) {
    console.error("Team membership verification failed:", error.message);

    return res.status(503).json({
      message: "Unable to verify project team membership.",
    });
  }
};

module.exports = requireProjectMember;