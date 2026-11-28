const { errorMiddleware, handleProxyError } = require("./errorMiddleware");

module.exports = {
  errorHandler: errorMiddleware,
  errorMiddleware,
  handleProxyError,
};
