
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {
  const { user, token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTasks(response.data);
      } catch (err) {
        setError("Unable to load tasks. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchTasks();
    else setLoading(false);
  }, [token]);

  const completed = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const stats = [
    { label: "Total Tasks", value: tasks.length, icon: "📋", color: "purple" },
    { label: "Completed", value: completed, icon: "✓", color: "green" },
    { label: "In Progress", value: inProgress, icon: "◷", color: "blue" },
    { label: "To Do", value: pending, icon: "○", color: "orange" },
  ];

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.fullName || "User"}! Here's your productivity overview.</p>
        </div>
        <div className="dashboard-date">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </header>

      {error && <div className="dashboard-error">{error}</div>}

      <section className="dashboard-stats">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
            <div>
              <p>{stat.label}</p>
              <h2>{loading ? "—" : stat.value}</h2>
            </div>
          </div>
        ))}
      </section>

      <section className="dashboard-content">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Tasks</h2>
            <p>Your latest task activity</p>
          </div>
        </div>

        {loading ? (
          <div className="dashboard-empty">Loading your tasks...</div>
        ) : recentTasks.length === 0 ? (
          <div className="dashboard-empty">
            <div className="empty-icon">📋</div>
            <h3>No tasks yet</h3>
            <p>Create your first task to start tracking your productivity.</p>
          </div>
        ) : (
          <div className="recent-task-list">
            {recentTasks.map((task) => (
              <div className="recent-task" key={task.id}>
                <div className="recent-task-info">
                  <h3>{task.title}</h3>
                  <p>{task.description || "No description"}</p>
                </div>
                <div className="recent-task-meta">
                  <span className={`task-priority ${task.priority?.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  <span className={`task-status ${task.status?.toLowerCase()}`}>
                    {task.status?.replace("_", " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
