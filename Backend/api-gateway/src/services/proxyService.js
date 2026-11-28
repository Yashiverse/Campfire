const { createProxyMiddleware, fixRequestBody } = require("http-proxy-middleware");
const { handleProxyError } = require("../middleware/errorMiddleware");

const createServiceProxy = (targetUrl) => {
  return createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,
    pathRewrite: (path, req) => req.originalUrl,
    on: {
      proxyReq: fixRequestBody,
      error: handleProxyError,
    },
  });
};

module.exports = {
  createServiceProxy,
};
