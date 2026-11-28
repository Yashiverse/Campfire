function getRequesterLabel(request) {
  if (request.name) return request.name;

  if (request.requester?.name) {
    return request.requester.name;
  }

  if (request.requesterId?.name) {
    return request.requesterId.name;
  }

  const id =
    request.requesterId?._id ||
    request.requesterId ||
    request.requester?._id;

  if (id) return `User ${String(id).slice(-6)}`;

  return "Unknown user";
}

export default function RequestCard({
  request,
  onAccept,
  onReject,
}) {
  const name = getRequesterLabel(request);
  const letter = name.charAt(0).toUpperCase();

  return (
    <div className="community-card request-card">
      <div className="request-person">
        <div className="community-avatar">
          {letter}
        </div>

        <div className="request-person-info">
          <h3>{name}</h3>
          <span>
            {request.username ||
              request.requester?.username ||
              "Campfire member"}
          </span>
        </div>

        <span
          className={`request-status ${request.status}-status`}
        >
          {request.status}
        </span>
      </div>

      <div className="request-project">
        <span>PROJECT</span>
        <h4>{request.projectName || "Project"}</h4>
      </div>

      <p className="request-message">
        {request.message || "No message provided."}
      </p>

      {request.status === "pending" &&
        request.incoming && (
          <div className="request-actions">
            <button
              className="accept-btn"
              onClick={() => onAccept(request)}
            >
              ✓ Accept
            </button>

            <button
              className="reject-btn"
              onClick={() => onReject(request)}
            >
              ✕ Reject
            </button>
          </div>
        )}

      {request.status === "accepted" && (
        <div className="request-actions">
          <span className="connected-label">
            ✓ Added to team
          </span>
        </div>
      )}

      {request.status === "rejected" && (
        <div className="request-actions">
          <span className="rejected-label">
            Request rejected
          </span>
        </div>
      )}
    </div>
  );
}