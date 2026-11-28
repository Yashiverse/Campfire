import { useEffect, useRef, useState } from "react";
import { createChatSocket } from "../../api/chatSocket";
import "../../style/ChatWindow.css";

const GATEWAY_URL = "http://localhost:5000";

export default function ChatWindow({ projectId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const token = localStorage.getItem("token");

  // Fetch previous messages
  useEffect(() => {
    if (!projectId || !token) return;

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `${GATEWAY_URL}/api/messages/${projectId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load messages");
        }

        setMessages(data.messages || []);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchMessages();
  }, [projectId, token]);

  // Socket connection and project room
  useEffect(() => {
    if (!projectId || !token) return;

    const socket = createChatSocket(token);
    socketRef.current = socket;

    socket.connect();

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_project", projectId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("joined_project", () => {
      setError("");
    });

    socket.on("new_message", (message) => {
      setMessages((previous) => {
        // Avoid duplicate messages
        if (
          previous.some(
            (existing) => existing._id === message._id
          )
        ) {
          return previous;
        }

        return [...previous, message];
      });
    });

    socket.on("chat_error", (message) => {
      setError(message);
    });

    socket.on("connect_error", (err) => {
      setConnected(false);
      setError(err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [projectId, token]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message
  const sendMessage = (e) => {
    e.preventDefault();

    if (!content.trim() || !socketRef.current) return;

    socketRef.current.emit("send_message", {
      projectId,
      content: content.trim(),
    });

    setContent("");
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h3>Project Chat</h3>

        <span className={connected ? "chat-online" : "chat-offline"}>
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      <div className="chat-messages">
        {messages.map((message) => {
          const isOwnMessage =
            message.senderId?.toString() ===
            currentUserId?.toString();

          return (
            <div
              key={message._id}
              className={`chat-message ${
                isOwnMessage ? "own-message" : "other-message"
              }`}
            >
              <div className="message-bubble">
                <span className="message-sender">
                  {isOwnMessage ? "You" : message.senderId}
                </span>

                <p>{message.content}</p>

                <small>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </small>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {error && <div className="chat-error">{error}</div>}

      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type your message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={2000}
        />

        <button type="submit" disabled={!connected || !content.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}