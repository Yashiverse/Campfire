export default function TeamMembersSection({
  teams,
  loading,
}) {
  if (loading) {
    return (
      <section className="community-section team-members-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              TEAM MEMBERS
            </span>
            <h2>Project team membership</h2>
          </div>
        </div>

        <p>Loading team information...</p>
      </section>
    );
  }

  return (
    <section className="community-section team-members-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">
            TEAM MEMBERS
          </span>
          <h2>Project team membership</h2>
        </div>
      </div>

      {teams.length === 0 ? (
        <div className="community-empty">
          <p>No team information available yet.</p>
        </div>
      ) : (
        teams.map((team) => (
          <div
            className="team-project-card"
            key={team.projectId}
          >
            <div className="team-project-heading">
              <div className="chat-list-icon">✦</div>

              <div>
                <h3>{team.projectName}</h3>
                <p>{team.members.length} members</p>
              </div>
            </div>

            <div className="team-member-list">
              {team.members.map((member, index) => {
                const id =
                  typeof member.userId === "object"
                    ? member.userId._id
                    : member.userId;

                const name =
                  member.name ||
                  member.user?.name ||
                  (id
                    ? `User ${String(id).slice(-6)}`
                    : "Member");

                return (
                  <span
                    key={`${team.projectId}-${id || index}`}
                    className="team-member-chip"
                  >
                    <span className="team-member-avatar">
                      {name.charAt(0).toUpperCase()}
                    </span>

                    {name}

                    {member.role === "owner" && (
                      <span className="owner-badge">
                        OWNER
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        ))
      )}
    </section>
  );
}