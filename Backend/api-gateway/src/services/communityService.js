const { communityServiceUrl } = require("../config/services");
const { createServiceProxy } = require("./proxyService");

const communityProxy = createServiceProxy(communityServiceUrl);

module.exports = {
  communityServiceUrl,
  communityProxy,
};