const loggerMiddleware = (req, res, next) => {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const method = req.method;
    const url = req.originalUrl || req.url;

    console.log(
      `[API-GATEWAY] ${method} ${url} -> ${statusCode} (${duration}ms)`
    );
  });

  next();
};

module.exports = loggerMiddleware;
