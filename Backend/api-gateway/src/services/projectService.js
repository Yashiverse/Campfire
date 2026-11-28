const { projectServiceUrl } = require("../config/services");
const { createServiceProxy } = require("./proxyService");

const projectProxy = createServiceProxy(projectServiceUrl);

module.exports = {
  projectServiceUrl,
  projectProxy,
};
