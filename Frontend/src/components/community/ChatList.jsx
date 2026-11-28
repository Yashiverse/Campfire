export default function ChatList({
  chats,
  selectedChat,
  onSelect,
}) {
  return (
    <div className="chat-sidebar">
      <div className="chat-sidebar-title">
        <h2>Project Chats</h2>
      </div>

      {chats.length === 0 ? (
        <div className="community-empty">
          <p>No project chats yet.</p>
        </div>
      ) : (
        chats.map((chat) => (
          <button
            key={chat.id}
            className={`chat-list-card ${
              selectedChat === chat.id
                ? "selected-chat"
                : ""
            }`}
            onClick={() => onSelect(chat.id)}
          >
            <div className="chat-list-icon">✦</div>

            <div className="chat-list-info">
              <h3>{chat.name}</h3>
              <p>{chat.members.length} members</p>
            </div>
          </button>
        ))
      )}
    </div>
  );
}