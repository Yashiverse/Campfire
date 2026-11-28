export default function CommunityTabs({
  activeTab,
  setActiveTab,
  counts,
}) {
  const tabs = [
    { id: "overview", label: "Overview" },
    {
      id: "sent",
      label: "Requests Sent",
      count: counts.sent,
    },
    {
      id: "pending",
      label: "Pending",
      count: counts.incoming,
    },
    {
      id: "accepted",
      label: "Accepted",
      count: counts.accepted,
    },
    {
      id: "chats",
      label: "Group Chats",
      count: counts.chats,
    },
  ];

  return (
    <div className="community-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`community-tab ${
            activeTab === tab.id ? "active" : ""
          }`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}

          {tab.count !== undefined && (
            <span className="tab-count">{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}