
const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "live", label: "Live Agent", icon: "◉" },
  { id: "history", label: "Call History", icon: "◷" },
  { id: "followups", label: "Follow-ups", icon: "↻" },
  { id: "handoffs", label: "Human Handoffs", icon: "⇄" },
  { id: "settings", label: "Voice Settings", icon: "⚙" },
];

function Sidebar({ page }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-name">Aria</span>
        <span className="brand-subtitle">Aura Skincare</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`nav-link ${page === item.id ? "active" : ""}`}
            aria-current={page === item.id ? "page" : undefined}
          >
            <span className="nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </a>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-status-dot" />
        <span>Aria AI Support</span>
      </div>
    </aside>
  );
}

export default Sidebar;
