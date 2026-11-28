const handleProxyError = (err, req, res) => {
  console.error(
    `[API-GATEWAY PROXY ERROR] Failed to proxy ${req.method} ${req.originalUrl}:`,
    err.message
  );

  if (res.headersSent) {
    return;
  }

  const isTimeout = err.code === "ETIMEDOUT" || err.code === "ESOCKETTIMEDOUT";
  const statusCode = isTimeout ? 504 : 502;
  const message = isTimeout
    ? "Gateway Timeout: Target service did not respond in time."
    : "Bad Gateway: Target service is currently unavailable.";

  res.status(statusCode).json({
    message,
    error: err.code || "PROXY_ERROR",
  });
};

const errorMiddleware = (err, req, res, next) => {
  console.error(`[API-GATEWAY ERROR]: ${err.stack || err.message}`);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error in API Gateway",
  });
};

module.exports = {
  errorMiddleware,
  handleProxyError,
};
