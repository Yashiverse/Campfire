const userServiceUrl =
  process.env.USER_SERVICE_URL || "http://localhost:5001";

const projectServiceUrl =
  process.env.PROJECT_SERVICE_URL || "http://localhost:5002";

const teamServiceUrl =
  process.env.TEAM_SERVICE_URL || "http://localhost:5003";

const notificationServiceUrl =
  process.env.NOTIFICATION_SERVICE_URL || "http://localhost:5004";

const communityServiceUrl =
  process.env.COMMUNITY_SERVICE_URL || "http://localhost:5005";

const chatServiceUrl =
  process.env.CHAT_SERVICE_URL || "http://localhost:5006";

module.exports = {
  userServiceUrl,
  projectServiceUrl,
  teamServiceUrl,
  notificationServiceUrl,
  communityServiceUrl,
  chatServiceUrl,
};