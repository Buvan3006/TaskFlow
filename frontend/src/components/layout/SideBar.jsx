import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: "▦" },
      { name: "My Tasks", path: "/tasks", icon: "✓" },
      { name: "Kanban Board", path: "/kanban", icon: "▤" },
      { name: "Projects", path: "/projects", icon: "▣" },
      { name: "Calendar", path: "/calendar", icon: "▦" },
    ],
  },
  {
    section: "PRODUCTIVITY",
    items: [
      { name: "Focus Timer", path: "/focus", icon: "◷" },
      { name: "Analytics", path: "/analytics", icon: "▥" },
    ],
  },
  {
    section: "PREFERENCES",
    items: [
      { name: "Settings", path: "/settings", icon: "⚙" },
      { name: "My Profile", path: "/profile", icon: "◉" },
    ],
  },
];

function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      <aside className={`taskflow-sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">T</div>
          <span>TaskFlow</span>
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="sidebar-navigation">
          {navigation.map((group) => (
            <div className="sidebar-group" key={group.section}>
              <p className="sidebar-section-title">{group.section}</p>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-plan">
            <div className="sidebar-plan-icon">✦</div>
            <div>
              <strong>Stay productive</strong>
              <p>One task at a time.</p>
            </div>
          </div>
          <p className="sidebar-version">TaskFlow · Version 1.0</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;