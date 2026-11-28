/**
 * 404 Not Found Middleware
 * Triggered when a requested endpoint is not handled by any route or proxy.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found on API Gateway`,
    timestamp: new Date().toISOString(),
  });
};

module.exports = notFoundHandler;
