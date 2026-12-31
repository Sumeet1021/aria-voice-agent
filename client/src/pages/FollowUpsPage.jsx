
function formatTimestamp(timestamp) {
  if (!timestamp) return "Time unavailable";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleString();
}

function getFollowUpLabel(call) {
  if (call.resolution === "Transferred" || call.handoff) {
    return "Transferred – Human support requested";
  }

  if (call.resolution === "Unresolved") {
    return "Unresolved – Needs review";
  }

  if (call.resolution === "In Progress") {
    return "In Progress – Active / awaiting details";
  }

  return call.resolution || "Needs review";
}

function getFollowUpStatusClass(call) {
  if (call.resolution === "Transferred" || call.handoff) {
    return "followup-transferred";
  }

  if (call.resolution === "Unresolved") {
    return "followup-unresolved";
  }

  return "followup-progress";
}

function FollowUpsPage({ followUps, loading, onOpen }) {
  return (
    <section className="followups-page followups-premium">
      <div className="followups-heading">
        <div className="followups-title">
          <p className="eyebrow">CUSTOMER SUPPORT / ACTION CENTER</p>
          <h2>Calls Needing Follow-up</h2>
          <p>
            Review transferred, unresolved, and in-progress calls.
            In-progress calls may still be active or awaiting customer details.
          </p>
        </div>

        <div className="followups-total">
          <span className="followups-total-label">TOTAL FOLLOW-UPS</span>
          <strong>{loading ? "..." : followUps.length}</strong>
          <span className="followups-total-caption">Requires attention</span>
        </div>
      </div>

      <div className="followups-content followups-premium-content">
        <div className="followups-content-heading">
          <div>
            <span className="panel-eyebrow">ACTION MANAGEMENT</span>
            <h3>Pending Attention</h3>
            <p>Conversations requiring further action</p>
          </div>

          <span className="followups-indicator">
            <span></span> Follow-up Records
          </span>
        </div>

        {loading ? (
          <div className="followups-empty">
            <div className="history-loader"></div>
            <p>Loading follow-up calls...</p>
          </div>
        ) : followUps.length === 0 ? (
          <div className="followups-empty">
            <span className="followups-empty-icon">✓</span>
            <h3>All caught up!</h3>
            <p>No calls currently need follow-up.</p>
          </div>
        ) : (
          <div className="followups-list">
            {followUps.map((call) => (
              <article
                className={`followup-card followup-card-premium ${getFollowUpStatusClass(call)}`}
                key={call._id}
              >
                <div className="followup-card-top">
                  <div className="followup-customer-icon">◉</div>

                  <div className="followup-record-info">
                    <strong>
                      {call.customerName && call.customerName !== "Unknown"
                        ? call.customerName
                        : "Customer"}
                    </strong>
                    <p>
                      {call.intent || "Unclassified Call"}
                      <span>·</span>
                      {call.callId}
                    </p>
                  </div>

                  <span className={`followup-status ${getFollowUpStatusClass(call)}`}>
                    {getFollowUpLabel(call)}
                  </span>
                </div>

                <div className="followup-details">
                  <div>
                    <span className="followup-detail-label">ORDER ID</span>
                    <strong>{call.orderId || "N/A"}</strong>
                  </div>

                  <div>
                    <span className="followup-detail-label">CREATED</span>
                    <strong>{formatTimestamp(call.createdAt)}</strong>
                  </div>
                </div>

                {call.summary && (
                  <div className="followup-summary">
                    <span>CALL SUMMARY</span>
                    <p>{call.summary}</p>
                  </div>
                )}

                <div className="followup-card-footer">
                  <span>Requires further attention</span>
                  <button
                    type="button"
                    className="followup-view-button"
                    onClick={() => onOpen(call.callId)}
                  >
                    View Details <span>→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FollowUpsPage;
