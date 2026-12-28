
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import "./Calendar.css";

const API_URL = "http://localhost:8080/api/tasks";

function Calendar() {
  const { token } = useAuth();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setTasks(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load calendar tasks. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchTasks();
    } else {
      setLoading(false);
      setError("Please log in to view your calendar.");
    }
  }, [token]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      cells.push(day);
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return cells;
  }, [year, month]);

  const getTasksForDay = (day) => {
    if (!day) return [];

    const dateString = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");

    return tasks.filter((task) => task.dueDate === dateString);
  };

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (day) => {
    const today = new Date();

    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const totalScheduled = tasks.filter((task) => task.dueDate).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED" && task.dueDate
  ).length;

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <div>
          <span className="calendar-eyebrow">SCHEDULE</span>
          <h1>Calendar</h1>
          <p>Manage deadlines and keep track of your schedule.</p>
        </div>

        <button className="calendar-today-btn" onClick={goToToday}>
          Today
        </button>
      </div>

      <div className="calendar-summary">
        <div className="calendar-summary-card">
          <span className="calendar-summary-icon purple">▦</span>
          <div>
            <p>Scheduled Tasks</p>
            <h3>{totalScheduled}</h3>
          </div>
        </div>

        <div className="calendar-summary-card">
          <span className="calendar-summary-icon green">✓</span>
          <div>
            <p>Completed Tasks</p>
            <h3>{completedTasks}</h3>
          </div>
        </div>

        <div className="calendar-summary-card">
          <span className="calendar-summary-icon blue">◷</span>
          <div>
            <p>Upcoming Tasks</p>
            <h3>
              {
                tasks.filter(
                  (task) =>
                    task.dueDate &&
                    task.dueDate >= new Date().toLocaleDateString("en-CA") &&
                    task.status !== "COMPLETED"
                ).length
              }
            </h3>
          </div>
        </div>
      </div>

      <div className="calendar-container">
        <div className="calendar-navigation">
          <div>
            <h2>{monthName}</h2>
            <p>Your monthly task schedule</p>
          </div>

          <div className="calendar-nav-buttons">
            <button onClick={goToPreviousMonth} aria-label="Previous month">
              ‹
            </button>
            <button onClick={goToNextMonth} aria-label="Next month">
              ›
            </button>
          </div>
        </div>

        {loading ? (
          <div className="calendar-message">Loading calendar...</div>
        ) : error ? (
          <div className="calendar-message calendar-error">
            {error}
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        ) : (
          <>
            <div className="calendar-weekdays">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div key={day}>{day}</div>
                )
              )}
            </div>

            <div className="calendar-grid">
              {calendarDays.map((day, index) => {
                const dayTasks = getTasksForDay(day);

                return (
                  <div
                    key={`${year}-${month}-${index}`}
                    className={`calendar-day ${
                      !day ? "empty-day" : ""
                    } ${isToday(day) ? "today-day" : ""}`}
                  >
                    {day && (
                      <>
                        <span className="calendar-day-number">{day}</span>

                        <div className="calendar-day-tasks">
                          {dayTasks.slice(0, 3).map((task) => (
                            <button
                              key={task.id}
                              className={`calendar-task ${
                                task.status === "COMPLETED"
                                  ? "task-completed"
                                  : ""
                              }`}
                              onClick={() => setSelectedTask(task)}
                              title={task.title}
                            >
                              {task.title}
                            </button>
                          ))}

                          {dayTasks.length > 3 && (
                            <span className="calendar-more">
                              +{dayTasks.length - 3} more
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="calendar-legend">
        <span><i className="legend-dot purple-dot" /> Scheduled task</span>
        <span><i className="legend-dot green-dot" /> Completed task</span>
        <span><i className="legend-dot today-dot" /> Today</span>
      </div>

      {selectedTask && (
        <div
          className="calendar-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTask(null);
            }
          }}
        >
          <div className="calendar-task-modal">
            <button
              className="calendar-modal-close"
              onClick={() => setSelectedTask(null)}
              aria-label="Close task details"
            >
              ×
            </button>

            <span className="calendar-eyebrow">TASK DETAILS</span>
            <h2>{selectedTask.title}</h2>

            <p>
              {selectedTask.description || "No description available."}
            </p>

            <div className="calendar-task-detail">
              <span>Status</span>
              <strong>{selectedTask.status?.replace("_", " ") || "N/A"}</strong>
            </div>

            <div className="calendar-task-detail">
              <span>Priority</span>
              <strong>{selectedTask.priority || "N/A"}</strong>
            </div>

            <div className="calendar-task-detail">
              <span>Due Date</span>
              <strong>
                {selectedTask.dueDate
                  ? new Date(
                      `${selectedTask.dueDate}T00:00:00`
                    ).toLocaleDateString()
                  : "Not set"}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Calendar;
