const {
  userServiceUrl,
  projectServiceUrl,
  teamServiceUrl,
  notificationServiceUrl,
  communityServiceUrl,
} = require("./services");

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

module.exports = {
  PORT,
  NODE_ENV,
  userServiceUrl,
  projectServiceUrl,
  teamServiceUrl,
  notificationServiceUrl,
  communityServiceUrl,
};