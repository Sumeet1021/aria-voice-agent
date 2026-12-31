
function CallHistoryPage({ calls, loading, onOpen }) {
  const getStatusClass = (resolution) => {
    const status = (resolution || "unknown").toLowerCase();

    if (status === "resolved") return "resolved";
    if (status === "unresolved") return "unresolved";
    if (status === "transferred") return "transferred";
    if (status === "in progress") return "progress";

    return "unknown";
  };

  return (
    <section className="call-history-page">
      <div className="call-history-header">
        <div>
          <p className="eyebrow">CUSTOMER SUPPORT / RECORDS</p>
          <h2>Call History</h2>
          <p className="call-history-subtitle">
            Review customer conversations and inspect individual call details.
          </p>
        </div>

        <div className="call-history-count">
          <span className="count-label">TOTAL CALLS</span>
          <strong>{calls.length}</strong>
          <span className="count-caption">Recorded conversations</span>
        </div>
      </div>

      <div className="call-history-panel call-history-premium">
        <div className="call-history-panel-heading">
          <div>
            <span className="panel-eyebrow">CONVERSATION MANAGEMENT</span>
            <h3>All Conversations</h3>
            <p>Customer interaction records</p>
          </div>

          <span className="history-live-label">
            <span className="history-live-dot"></span>
            Call Records
          </span>
        </div>

        {loading ? (
          <div className="history-empty-state">
            <div className="history-loader"></div>
            <p>Loading call records...</p>
          </div>
        ) : calls.length === 0 ? (
          <div className="history-empty-state">
            <span className="history-empty-icon">◷</span>
            <h3>No calls yet</h3>
            <p>Customer conversations will appear here when recorded.</p>
          </div>
        ) : (
          <div className="history-record-list">
            {calls.map((call) => (
              <article
                className={`history-record history-record-premium ${getStatusClass(call.resolution)}`}
                key={call._id}
              >
                <div className="history-record-icon">
                  <span>◉</span>
                </div>

                <div className="history-record-info">
                  <strong>
                    {call.intent && call.intent !== "Unknown"
                      ? call.intent
                      : "Unclassified Call"}
                  </strong>

                  <p>
                    {call.customerName && call.customerName !== "Unknown"
                      ? call.customerName
                      : "Customer"}
                    <span className="history-separator">·</span>
                    {call.callId}
                  </p>
                </div>

                <div className="history-record-status">
                  <span className="history-status-label">RESOLUTION</span>
                  <span className={`history-status-value ${getStatusClass(call.resolution)}`}>
                    {call.resolution || "Unknown"}
                  </span>
                </div>

                <button
                  type="button"
                  className="history-view-button"
                  onClick={() => onOpen(call.callId)}
                  aria-label={`View call details for ${call.callId}`}
                >
                  View Details <span>→</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CallHistoryPage;
