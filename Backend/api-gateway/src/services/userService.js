const { userServiceUrl } = require("../config/services");
const { createServiceProxy } = require("./proxyService");

const userProxy = createServiceProxy(userServiceUrl);

module.exports = {
  userServiceUrl,
  userProxy,
};
