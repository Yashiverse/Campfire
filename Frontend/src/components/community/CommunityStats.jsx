const stats = [
  { label: "Requests sent", icon: "↗", key: "sent" },
  { label: "Incoming requests", icon: "◷", key: "incoming" },
  { label: "Accepted", icon: "✓", key: "accepted" },
  { label: "Project chats", icon: "☰", key: "chats" },
];

export default function CommunityStats({
  sent,
  incoming,
  accepted,
  chats,
}) {
  const values = {
    sent,
    incoming,
    accepted,
    chats,
  };

  return (
    <div className="community-stats">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.key}>
          <span className="stat-icon">{stat.icon}</span>

          <div>
            <h2>{values[stat.key]}</h2>
            <p>{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}