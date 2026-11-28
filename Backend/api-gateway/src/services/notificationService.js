const { notificationServiceUrl } = require("../config/services");
const { createServiceProxy } = require("./proxyService");

const notificationProxy = createServiceProxy(notificationServiceUrl);

module.exports = {
  notificationServiceUrl,
  notificationProxy,
};
