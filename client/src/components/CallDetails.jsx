
function formatTimestamp(timestamp) {
  if (!timestamp) return "Time unavailable";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleString();
}

function CallDetails({ call, loading, error, onClose }) {
  if (!loading && !error && !call) return null;

  return (
    <section className="panel call-details-panel">
      {loading && <p>Loading call details...</p>}

      {error && (
        <>
          <p className="error">{error}</p>
          <button
            type="button"
            className="reset-settings"
            onClick={onClose}
          >
            Close
          </button>
        </>
      )}

      {call && !loading && !error && (
        <>
          <div className="call-details-header">
            <div>
              <p className="eyebrow">CALL DETAILS</p>
              <h2>
                {call.intent && call.intent !== "Unknown"
                  ? call.intent
                  : "Unclassified Call"}
              </h2>
              <p>{call.intent}</p>
            </div>

            <button
              type="button"
              className="reset-settings"
              onClick={onClose}
            >
              Close Details ✕
            </button>
          </div>

          {/* Call Information */}
          <div className="call-details-grid">
            <div className="call-detail-item">
              <small>Call ID</small>
              <strong>{call.callId}</strong>
            </div>

            <div className="call-detail-item">
              <small>Order ID</small>
              <strong>{call.orderId || "N/A"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Language</small>
              <strong>{call.language || "Unknown"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Resolution</small>
              <strong>{call.resolution || "Unknown"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Verification</small>
              <strong>{call.verificationStatus || "Unknown"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Sentiment</small>
              <strong>{call.sentiment || "Unknown"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Call Duration</small>
              <strong>{call.durationSeconds || 0} seconds</strong>
            </div>

            <div className="call-detail-item">
              <small>Human Handoff</small>
              <strong>{call.handoff ? "Yes" : "No"}</strong>
            </div>

            <div className="call-detail-item">
              <small>Created At</small>
              <strong>{formatTimestamp(call.createdAt)}</strong>
            </div>
          </div>

          {/* Summary */}
          <div className="call-summary">
            <h3>Call Summary</h3>
            <p>{call.summary || "No call summary available."}</p>
          </div>

          {/* Tools Used */}
          <div className="call-summary">
            <h3>Tools Used</h3>

            {call.toolsUsed?.length > 0 ? (
              <div className="call-tools">
                {call.toolsUsed.map((tool, index) => (
                  <span key={`${tool}-${index}`}>{tool}</span>
                ))}
              </div>
            ) : (
              <p>No tools were recorded.</p>
            )}
          </div>

          {/* Full Transcript */}
          <div className="call-transcript">
            <h3>Full Conversation Transcript</h3>

            {!call.transcript?.length ? (
              <p>No transcript available.</p>
            ) : (
              call.transcript.map((message, index) => (
                <div
                  className={`transcript-entry ${
                    message.speaker === "Customer"
                      ? "transcript-customer"
                      : "transcript-aria"
                  }`}
                  key={message._id || index}
                >
                  <div className="transcript-entry-header">
                    <strong>{message.speaker}</strong>
                    <small>{formatTimestamp(message.timestamp)}</small>
                  </div>

                  <p>{message.message}</p>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default CallDetails;
