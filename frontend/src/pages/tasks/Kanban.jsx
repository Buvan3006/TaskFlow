
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import "./Kanban.css";

const columns = [
  { id: "TODO", title: "To Do", color: "#64748b" },
  { id: "IN_PROGRESS", title: "In Progress", color: "#3b82f6" },
  { id: "COMPLETED", title: "Completed", color: "#16a34a" },
];

function Kanban() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draggedTask, setDraggedTask] = useState(null);
  const [updating, setUpdating] = useState(false);

  const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/tasks");
      setTasks(response.data);
      setError("");
    } catch {
      setError("Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleDrop = async (status) => {
    if (!draggedTask || draggedTask.status === status || updating) return;

    const task = draggedTask;
    const previousTasks = tasks;

    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, status } : item
      )
    );

    setDraggedTask(null);
    setUpdating(true);
    setError("");

    try {
      await api.put(`/tasks/${task.id}`, {
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        status,
        dueDate: task.dueDate || null,
      });
    } catch {
      setTasks(previousTasks);
      setError("Unable to update task status. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="kanban-loading">Loading Kanban board...</div>;
  }

  return (
    <div className="kanban-page">
      <header className="kanban-header">
        <div>
          <span className="kanban-eyebrow">WORKSPACE</span>
          <h1>Kanban Board</h1>
          <p>Visualize your workflow and move tasks between stages.</p>
        </div>
        <div className="kanban-total">
          <strong>{tasks.length}</strong>
          <span>Total Tasks</span>
        </div>
      </header>

      {error && <div className="kanban-error">{error}</div>}

      <div className="kanban-instruction">
        Drag and drop a task card into another column to update its status.
      </div>

      <section className="kanban-board">
        {columns.map((column) => {
          const columnTasks = tasks.filter(
            (task) => task.status === column.id
          );

          return (
            <div
              className="kanban-column"
              key={column.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(column.id)}
            >
              <div className="kanban-column-heading">
                <div className="kanban-column-title">
                  <span
                    className="kanban-dot"
                    style={{ background: column.color }}
                  />
                  <h2>{column.title}</h2>
                </div>
                <span className="kanban-count">{columnTasks.length}</span>
              </div>

              <div className="kanban-cards">
                {columnTasks.length === 0 ? (
                  <div className="kanban-empty">
                    Drop tasks here
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <article
                      className={`kanban-card ${
                        draggedTask?.id === task.id ? "dragging" : ""
                      }`}
                      key={task.id}
                      draggable={!updating}
                      onDragStart={() => setDraggedTask(task)}
                      onDragEnd={() => setDraggedTask(null)}
                    >
                      <div className="kanban-card-top">
                        <span
                          className={`kanban-priority ${task.priority?.toLowerCase()}`}
                        >
                          {task.priority}
                        </span>
                        <span className="kanban-drag-icon">⠿</span>
                      </div>

                      <h3>{task.title}</h3>

                      {task.description && (
                        <p>{task.description}</p>
                      )}

                      <div className="kanban-card-footer">
                        <span>
                          {task.dueDate
                            ? `Due: ${new Date(task.dueDate).toLocaleDateString("en-IN")}`
                            : "No due date"}
                        </span>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default Kanban;
