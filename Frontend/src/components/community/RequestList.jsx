import RequestCard from "./RequestCard";

export default function RequestList({
  requests,
  emptyText,
  onAccept,
  onReject,
}) {
  return (
    <div className="community-grid">
      {requests.length > 0 ? (
        requests.map((request) => (
          <RequestCard
            key={request._id || request.id}
            request={request}
            onAccept={onAccept}
            onReject={onReject}
          />
        ))
      ) : (
        <div className="community-empty">
          <div className="empty-icon">✦</div>
          <p>{emptyText}</p>
        </div>
      )}
    </div>
  );
}