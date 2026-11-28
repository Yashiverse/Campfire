const { userServiceUrl, userProxy } = require("./userService");
const { projectServiceUrl, projectProxy } = require("./projectService");
const { teamServiceUrl, teamProxy } = require("./teamService");
const {
  notificationServiceUrl,
  notificationProxy,
} = require("./notificationService");
const { createServiceProxy } = require("./proxyService");

module.exports = {
  userServiceUrl,
  userProxy,
  projectServiceUrl,
  projectProxy,
  teamServiceUrl,
  teamProxy,
  notificationServiceUrl,
  notificationProxy,
  createServiceProxy,
};
