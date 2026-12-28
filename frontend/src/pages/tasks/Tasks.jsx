
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import "./Tasks.css";

const initialForm = {
  title: "",
  description: "",
  priority: "MEDIUM",
  status: "TODO",
  dueDate: "",
};

function Tasks() {
  const { token } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
      setError("Unable to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate || null,
      };

      if (editingId) {
        await api.put(`/tasks/${editingId}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save task."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setFormData({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "MEDIUM",
      status: task.status || "TODO",
      dueDate: task.dueDate || "",
    });

    setEditingId(task.id);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await api.delete(`/tasks/${id}`);
      await fetchTasks();
    } catch {
      setError("Unable to delete task.");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  };

  return (
    <div className="tasks-page">
      <header className="tasks-header">
        <div>
          <span className="tasks-eyebrow">WORKSPACE</span>
          <h1>My Tasks</h1>
          <p>Organize, prioritize and track your daily work.</p>
        </div>

        <button
          className="add-task-btn"
          onClick={() => {
            setFormData(initialForm);
            setEditingId(null);
            setShowForm(true);
            setError("");
          }}
        >
          + Create Task
        </button>
      </header>

      {error && <div className="tasks-error">{error}</div>}

      <section className="tasks-toolbar">
        <input
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </section>

      {showForm && (
        <div className="task-modal-overlay">
          <form className="task-form" onSubmit={handleSubmit}>
            <div className="task-form-heading">
              <h2>{editingId ? "Edit Task" : "Create New Task"}</h2>
              <button type="button" onClick={closeForm}>✕</button>
            </div>

            <label>Task Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your task..."
              rows="3"
            />

            <div className="task-form-row">
              <div>
                <label>Priority</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              <div>
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <label>Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate || ""}
              onChange={handleChange}
            />

            <div className="task-form-actions">
              <button type="button" className="cancel-btn" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="save-task-btn" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Task" : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="tasks-list-section">
        <div className="tasks-list-heading">
          <h2>All Tasks</h2>
          <span>{filteredTasks.length} tasks</span>
        </div>

        {loading ? (
          <div className="tasks-empty">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="tasks-empty">
            <div>📋</div>
            <h3>No tasks found</h3>
            <p>Create a task or change your search filters.</p>
          </div>
        ) : (
          <div className="tasks-table-wrapper">
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <small>{task.description || "No description"}</small>
                    </td>

                    <td>
                      <span className={`task-badge ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`task-badge ${task.status.toLowerCase()}`}>
                        {task.status.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td>
                      <div className="task-actions">
                        <button onClick={() => handleEdit(task)}>Edit</button>
                        <button
                          className="delete-task-btn"
                          onClick={() => handleDelete(task.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Tasks;
