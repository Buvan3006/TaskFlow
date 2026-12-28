import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Topbar.css";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/tasks": "My Tasks",
  "/kanban": "Kanban Board",
  "/projects": "Projects",
  "/calendar": "Calendar",
  "/focus": "Focus Timer",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/profile": "My Profile",
};

function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const title = pageTitles[location.pathname] || "TaskFlow";

  const initials = (user?.fullName || "U")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="taskflow-topbar">
      <div className="topbar-left">
        <button
          className="topbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          ☰
        </button>

        <div>
          <h1>{title}</h1>
          <p>Welcome back to TaskFlow</p>
        </div>
      </div>

      <div className="topbar-right">
        <button
          className="topbar-profile"
          onClick={() => navigate("/profile")}
          aria-label="Open profile"
        >
          <span className="topbar-avatar">{initials}</span>
          <span className="topbar-user-name">
            {user?.fullName || "My Account"}
          </span>
          <span className="topbar-dropdown">⌄</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;