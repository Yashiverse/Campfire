import { io } from "socket.io-client";

const GATEWAY_URL = "http://localhost:5000";

export const createChatSocket = (token) => {
  return io(GATEWAY_URL, {
    auth: {
      token,
    },
    autoConnect: false,
  });
};