
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import "./Analytics.css";

const API_URL = "http://localhost:8080/api/tasks";

function Analytics() {
  const { token } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTasks(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load analytics. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchTasks();
    } else {
      setLoading(false);
      setError("Please log in to view analytics.");
    }
  }, [token]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(
      (task) => task.status === "COMPLETED"
    ).length;
    const inProgress = tasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length;
    const todo = tasks.filter(
      (task) => task.status === "TODO"
    ).length;

    const completionRate = total
      ? Math.round((completed / total) * 100)
      : 0;

    const high = tasks.filter(
      (task) => task.priority === "HIGH"
    ).length;
    const medium = tasks.filter(
      (task) => task.priority === "MEDIUM"
    ).length;
    const low = tasks.filter(
      (task) => task.priority === "LOW"
    ).length;

    const today = new Date();
    const week = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dateString = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const completedOnDay = tasks.filter((task) => {
        if (task.status !== "COMPLETED") return false;

        const completedDate = task.updatedAt || task.createdAt;

        return completedDate?.slice(0, 10) === dateString;
      }).length;

      week.push({
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        count: completedOnDay,
      });
    }

    return {
      total,
      completed,
      inProgress,
      todo,
      completionRate,
      high,
      medium,
      low,
      week,
    };
  }, [tasks]);

  const maxWeekly = Math.max(
    ...stats.week.map((item) => item.count),
    1
  );

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="analytics-message">Loading analytics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-page">
        <div className="analytics-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <span className="analytics-eyebrow">INSIGHTS</span>
          <h1>Analytics</h1>
          <p>Understand your productivity and track your progress.</p>
        </div>

        <span className="analytics-live-label">
          <i /> Live task data
        </span>
      </div>

      <div className="analytics-stats-grid">
        <div className="analytics-stat-card">
          <span className="analytics-stat-icon purple">▦</span>
          <div>
            <p>Total Tasks</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="analytics-stat-card">
          <span className="analytics-stat-icon green">✓</span>
          <div>
            <p>Completed</p>
            <h2>{stats.completed}</h2>
          </div>
        </div>

        <div className="analytics-stat-card">
          <span className="analytics-stat-icon blue">◷</span>
          <div>
            <p>In Progress</p>
            <h2>{stats.inProgress}</h2>
          </div>
        </div>

        <div className="analytics-stat-card">
          <span className="analytics-stat-icon orange">○</span>
          <div>
            <p>To Do</p>
            <h2>{stats.todo}</h2>
          </div>
        </div>
      </div>

      <div className="analytics-main-grid">
        <section className="analytics-panel completion-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Task Completion</h2>
              <p>Overall completion performance</p>
            </div>
          </div>

          <div className="completion-content">
            <div
              className="completion-ring"
              style={{
                background: `conic-gradient(var(--primary) ${stats.completionRate * 3.6}deg, var(--border) 0deg)`,
              }}
            >
              <div className="completion-ring-inner">
                <strong>{stats.completionRate}%</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="completion-breakdown">
              <div>
                <span className="breakdown-dot completed-dot" />
                <span>Completed</span>
                <strong>{stats.completed}</strong>
              </div>
              <div>
                <span className="breakdown-dot progress-dot" />
                <span>In Progress</span>
                <strong>{stats.inProgress}</strong>
              </div>
              <div>
                <span className="breakdown-dot todo-dot" />
                <span>To Do</span>
                <strong>{stats.todo}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="analytics-panel priority-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Priority Distribution</h2>
              <p>Tasks by priority level</p>
            </div>
          </div>

          {[
            { label: "High Priority", value: stats.high, className: "high" },
            { label: "Medium Priority", value: stats.medium, className: "medium" },
            { label: "Low Priority", value: stats.low, className: "low" },
          ].map((item) => {
            const percentage = stats.total
              ? (item.value / stats.total) * 100
              : 0;

            return (
              <div className="priority-row" key={item.className}>
                <div className="priority-label">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
                <div className="priority-track">
                  <div
                    className={`priority-fill ${item.className}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <section className="analytics-panel weekly-panel">
        <div className="analytics-panel-heading">
          <div>
            <h2>Weekly Productivity</h2>
            <p>Completed tasks over the last 7 days</p>
          </div>
        </div>

        <div className="weekly-chart">
          {stats.week.map((item) => (
            <div className="weekly-chart-column" key={item.day}>
              <span className="weekly-value">{item.count}</span>

              <div className="weekly-bar-area">
                <div
                  className="weekly-bar"
                  style={{
                    height: `${Math.max(
                      (item.count / maxWeekly) * 100,
                      item.count > 0 ? 8 : 0
                    )}%`,
                  }}
                  title={`${item.count} completed tasks`}
                />
              </div>

              <span className="weekly-day">{item.day}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="analytics-footer-note">
        <span>ⓘ</span>
        Analytics are calculated from your current task records. Weekly completion
        uses the task's updatedAt or createdAt timestamp when available.
      </div>
    </div>
  );
}

export default Analytics;
