
function Overview({ calls, handoffs, topReasons, loading, onOpen }) {
  const resolvedCalls = calls.filter(
    (call) => call.resolution === "Resolved"
  ).length;

  const resolvedPercentage =
    calls.length > 0
      ? ((resolvedCalls / calls.length) * 100).toFixed(1)
      : "0.0";

  const activityDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    return {
      date,
      label: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      count: 0,
    };
  });

  calls.forEach((call) => {
    if (!call.createdAt) return;

    const callDate = new Date(call.createdAt);
    if (Number.isNaN(callDate.getTime())) return;

    const matchingDay = activityDays.find(
      (day) => day.date.toDateString() === callDate.toDateString()
    );

    if (matchingDay) matchingDay.count += 1;
  });

  const maxActivity = Math.max(
    ...activityDays.map((day) => day.count),
    1
  );

  const chartPoints = activityDays.map((day, index) => ({
    x: 35 + index * (630 / 6),
    y: 175 - (day.count / maxActivity) * 140,
    ...day,
  }));

  const activityLine = chartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const outcomeTypes = [
    { label: "Resolved", color: "#10B981" },
    { label: "Unresolved", color: "#F87171" },
    { label: "Transferred", color: "#F59E0B" },
    { label: "In Progress", color: "#64748B" },
  ];

  const outcomes = outcomeTypes.map((item) => ({
    ...item,
    count: calls.filter(
      (call) => call.resolution === item.label
    ).length,
  }));

  let currentAngle = 0;

  const outcomeGradient = outcomes
    .map((item) => {
      const percentage =
        calls.length > 0 ? (item.count / calls.length) * 100 : 0;

      const start = currentAngle;
      currentAngle += percentage * 3.6;

      return `${item.color} ${start}deg ${currentAngle}deg`;
    })
    .join(", ");

  const icons = {
    calls: (
      <>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.8a2 2 0 0 1-.45 2.11L8.07 9.93a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.68a2 2 0 0 1 1.72 2.03z" />
      </>
    ),
    handoffs: (
      <>
        <path d="M7 17l-5-5 5-5" />
        <path d="M2 12h15a5 5 0 0 1 0 10h-2" />
        <path d="M17 7l5 5-5 5" />
      </>
    ),
    resolved: (
      <>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <path d="m9 11 3 3L22 4" />
      </>
    ),
    percentage: (
      <>
        <circle cx="7" cy="7" r="3" />
        <circle cx="17" cy="17" r="3" />
        <path d="m19 5-14 14" />
      </>
    ),
  };

const stats = [
  {
    label: "Total Calls",
    value: calls.length,
    icon: "calls",
    description: "Recorded conversations",
    color: "green",
  },
  {
    label: "Human Handoffs",
    value: handoffs.length,
    icon: "handoffs",
    description: "Support escalations",
    color: "purple",
  },
  {
    label: "Resolved Calls",
    value: resolvedCalls,
    icon: "resolved",
    description: "Successfully resolved",
    color: "blue",
  },
  {
    label: "Resolution Rate",
    value: `${resolvedPercentage}%`,
    icon: "percentage",
    description: "Share of total calls",
    color: "gold",
  },
];
  return (
    <div className="overview-page">

      {/* Welcome Header */}
      <section className="overview-welcome">
        <div>
          <p className="overview-eyebrow">
            WORKSPACE / OVERVIEW
          </p>
          <h2>Good to see you again.</h2>
          <p className="overview-subtitle">
            Here's what's happening with your customer support operations.
          </p>
        </div>

        <div className="overview-system-status">
          <span className="overview-status-dot" />
          <div>
            <strong>Aria Assistant</strong>
            <small>System monitoring active</small>
          </div>
        </div>
      </section>

      {/* KPI Statistics */}
      <section className="stats premium-stats">
        {stats.map((stat) => (
          <article className="stat-card premium-stat-card" key={stat.label}>
            <div className="stat-card-top">
              <span className="stat-label">{stat.label}</span>
              <span className={`stat-icon ${stat.color}`}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icons[stat.icon]}
                </svg>
              </span>
            </div>

            <h3>{loading ? "..." : stat.value}</h3>
            <p className="stat-description">{stat.description}</p>
          </article>
        ))}
      </section>

      {/* Analytics */}
      <section className="analytics-grid">

        {/* Call Activity */}
        <article className="panel analytics-panel premium-panel">
          <div className="analytics-heading">
            <div>
              <span className="panel-eyebrow">PERFORMANCE</span>
              <h2>Call Activity</h2>
              <p>Recorded conversations over the last seven days</p>
            </div>
            <span className="chart-indicator">7 DAYS</span>
          </div>

          {loading ? (
            <p>Loading call activity...</p>
          ) : (
            <>
              <div className="activity-chart">
                <svg
                  viewBox="0 0 700 220"
                  role="img"
                  aria-label="Call activity over the last seven days"
                >
                  {[35, 82, 129, 175].map((y) => (
                    <line
                      key={y}
                      x1="35"
                      y1={y}
                      x2="665"
                      y2={y}
                      className="chart-grid-line"
                    />
                  ))}

                  <polyline
                    points={activityLine}
                    className="activity-line"
                  />

                  {chartPoints.map((point, index) => (
                    <circle
                      key={index}
                      cx={point.x}
                      cy={point.y}
                      r="5"
                      className="activity-point"
                    />
                  ))}
                </svg>

                <div className="activity-labels">
                  {chartPoints.map((point, index) => (
                    <span key={index}>{point.label}</span>
                  ))}
                </div>
              </div>

              <div className="chart-summary">
                <div>
                  <strong>{calls.length}</strong>
                  <span>Total recorded calls</span>
                </div>
                <span className="chart-summary-note">
                  Dashboard records
                </span>
              </div>
            </>
          )}
        </article>

        {/* Call Outcomes */}
        <article className="panel analytics-panel premium-panel">
          <div className="analytics-heading">
            <div>
              <span className="panel-eyebrow">CALL QUALITY</span>
              <h2>Call Outcomes</h2>
              <p>Distribution by resolution status</p>
            </div>
          </div>

          {loading ? (
            <p>Loading call outcomes...</p>
          ) : (
            <>
              <div className="outcome-chart-area">
                <div
                  className="outcome-donut"
                  style={{
                    background:
                      calls.length > 0
                        ? `conic-gradient(${outcomeGradient})`
                        : "#25332E",
                  }}
                >
                  <div className="outcome-donut-center">
                    <strong>{calls.length}</strong>
                    <span>Total Calls</span>
                  </div>
                </div>
              </div>

              <div className="outcome-legend">
                {outcomes.map((item) => (
                  <div
                    className="outcome-legend-item"
                    key={item.label}
                  >
                    <span
                      className="legend-dot"
                      style={{ background: item.color }}
                    />
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </article>
      </section>

      {/* Customer Query Reasons */}
      <section className="panel premium-panel">
        <div className="section-heading">
          <div>
            <span className="panel-eyebrow">CUSTOMER INSIGHTS</span>
            <h2>Top Customer Query Reasons</h2>
            <p>Most common reasons customers contact Aria</p>
          </div>
          <span className="section-count">
            {topReasons.length} categories
          </span>
        </div>

        {loading ? (
          <p>Loading customer query reasons...</p>
        ) : topReasons.length === 0 ? (
          <p>No classified customer queries available.</p>
        ) : (
          <div className="top-reasons-list">
            {topReasons.map((reason) => {
              const maxCount = Math.max(
                ...topReasons.map((item) => item.count),
                1
              );

              const percentage = Math.round(
                (reason.count / maxCount) * 100
              );

              return (
                <article className="reason-item" key={reason.intent}>
                  <div className="reason-header">
                    <strong>{reason.intent}</strong>
                    <span>{reason.count} calls</span>
                  </div>

                  <div className="reason-bar">
                    <div
                      className="reason-bar-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Call History */}
      <section className="panel premium-panel">
        <div className="section-heading">
          <div>
            <span className="panel-eyebrow">ACTIVITY</span>
            <h2>Recent Call History</h2>
            <p>Review customer conversations and their outcomes</p>
          </div>
          <span className="section-count">
            {calls.length} records
          </span>
        </div>

        {loading ? (
          <p>Loading calls...</p>
        ) : calls.length === 0 ? (
          <p>No calls recorded yet.</p>
        ) : (
          <div className="premium-record-list">
            {calls.map((call) => (
              <article className="record premium-record" key={call._id}>
                <button
                  type="button"
                  className="record-open"
                  onClick={() => onOpen(call.callId)}
                  aria-label={`View call details for ${call.callId}`}
                >
                  <div className="record-avatar">
                    {(call.customerName &&
                    call.customerName !== "Unknown"
                      ? call.customerName
                      : "C"
                    ).charAt(0).toUpperCase()}
                  </div>

                  <div className="premium-record-info">
                    <strong>
                      {call.intent && call.intent !== "Unknown"
                        ? call.intent
                        : "Unclassified Call"}
                    </strong>
                    <p>
                      {call.customerName &&
                      call.customerName !== "Unknown"
                        ? call.customerName
                        : "Customer"}{" "}
                      · {call.callId}
                    </p>
                  </div>

                  <span className="record-status">
                    {call.resolution || "Unknown"}
                  </span>

                  <span className="record-action">
                    View Details →
                  </span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Human Handoffs */}
      <section className="panel premium-panel">
        <div className="section-heading">
          <div>
            <span className="panel-eyebrow">ESCALATION MANAGEMENT</span>
            <h2>Human Handoff Requests</h2>
            <p>Customer conversations requiring human assistance</p>
          </div>
          <span className="section-count">
            {handoffs.length} requests
          </span>
        </div>

        {loading ? (
          <p>Loading handoffs...</p>
        ) : handoffs.length === 0 ? (
          <p>No handoff requests yet.</p>
        ) : (
          <div className="premium-record-list">
            {handoffs.map((handoff) => (
              <article className="record premium-record" key={handoff._id}>
                <div className="record-avatar handoff-avatar">
                  {(handoff.customerName || "C")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="premium-record-info">
                  <strong>{handoff.customerName}</strong>
                  <p>
                    {handoff.orderId} · {handoff.reason}
                  </p>
                </div>

                <span className="record-status">
                  {handoff.status}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Overview;
