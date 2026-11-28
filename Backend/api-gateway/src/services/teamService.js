const { teamServiceUrl } = require("../config/services");
const { createServiceProxy } = require("./proxyService");

const teamProxy = createServiceProxy(teamServiceUrl);

module.exports = {
  teamServiceUrl,
  teamProxy,
};
