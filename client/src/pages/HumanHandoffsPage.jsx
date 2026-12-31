
function HumanHandoffsPage({ handoffs, loading }) {
  return (
    <section className="human-handoffs-page handoffs-premium">
      <div className="handoffs-heading">
        <div className="handoffs-title">
          <p className="eyebrow">CUSTOMER SUPPORT / ESCALATIONS</p>
          <h2>Human Handoffs</h2>
          <p>
            Review customers who requested or were transferred to human support.
          </p>
        </div>

        <div className="handoffs-total">
          <span>TOTAL HANDOFFS</span>
          <strong>{loading ? "..." : handoffs.length}</strong>
          <small>Customer escalations</small>
        </div>
      </div>

      <div className="handoffs-content handoffs-premium-content">
        <div className="handoffs-content-heading">
          <div>
            <span className="panel-eyebrow">ESCALATION MANAGEMENT</span>
            <h3>Escalation Requests</h3>
            <p>Customers requiring human assistance</p>
          </div>

          <span className="handoffs-indicator">
            <span></span> Handoff Records
          </span>
        </div>

        {loading ? (
          <div className="handoffs-empty">
            <div className="history-loader"></div>
            <p>Loading handoff requests...</p>
          </div>
        ) : handoffs.length === 0 ? (
          <div className="handoffs-empty">
            <span className="handoffs-empty-icon">↗</span>
            <h3>No handoffs yet</h3>
            <p>Human support requests will appear here.</p>
          </div>
        ) : (
          <div className="handoffs-list">
            {handoffs.map((handoff) => (
              <article className="handoff-card handoff-card-premium" key={handoff._id}>
                <div className="handoff-card-top">
                  <div className="handoff-customer-icon">♙</div>

                  <div className="handoff-customer-info">
                    <strong>{handoff.customerName || "Customer"}</strong>
                    <p>Human support request</p>
                  </div>

                  <span className="handoff-status">
                    {handoff.status || "Pending"}
                  </span>
                </div>

                <div className="handoff-details">
                  <div>
                    <span>ORDER ID</span>
                    <strong>{handoff.orderId || "N/A"}</strong>
                  </div>

                  <div>
                    <span>REQUEST STATUS</span>
                    <strong>{handoff.status || "Pending"}</strong>
                  </div>
                </div>

                <div className="handoff-reason">
                  <span>HANDOFF REASON</span>
                  <p>{handoff.reason || "Not specified"}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default HumanHandoffsPage;
