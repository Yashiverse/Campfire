const authMiddleware = require("./authMiddleware");
const { errorMiddleware, handleProxyError } = require("./errorMiddleware");
const loggerMiddleware = require("./loggerMiddleware");

module.exports = {
  authMiddleware,
  errorMiddleware,
  handleProxyError,
  loggerMiddleware,
};
