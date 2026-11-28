const { chatServiceUrl } = require("../config/services");
const { createProxyMiddleware } = require("http-proxy-middleware");

const chatService = createProxyMiddleware({
  target: chatServiceUrl,
  changeOrigin: true,
});

module.exports = chatService;