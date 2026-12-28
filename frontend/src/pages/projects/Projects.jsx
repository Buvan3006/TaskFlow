
import { useEffect, useMemo, useState } from "react";
import "./Projects.css";

const STORAGE_KEY = "taskflow_projects";

const emptyForm = {
  name: "",
  description: "",
  status: "ACTIVE",
  dueDate: "",
  color: "#635bff",
};

function Projects() {
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filter === "ALL" || project.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, filter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description,
      status: project.status,
      dueDate: project.dueDate || "",
      color: project.color,
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (form.dueDate && form.dueDate < new Date().toLocaleDateString("en-CA")) {
      setError("Due date cannot be in the past.");
      return;
    }

    if (editingId) {
      setProjects((current) =>
        current.map((project) =>
          project.id === editingId
            ? { ...project, ...form, name: form.name.trim() }
            : project
        )
      );
    } else {
      setProjects((current) => [
        {
          id: crypto.randomUUID(),
          ...form,
          name: form.name.trim(),
          createdAt: new Date().toISOString(),
        },
        ...current,
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setError("");
  };

  const deleteProject = (id) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      setProjects((current) =>
        current.filter((project) => project.id !== id)
      );
    }
  };

  const updateStatus = (id, status) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, status } : project
      )
    );
  };

  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE"
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "COMPLETED"
  ).length;

  const onHoldCount = projects.filter(
    (project) => project.status === "ON_HOLD"
  ).length;

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div>
          <span className="projects-eyebrow">WORKSPACE</span>
          <h1>Projects</h1>
          <p>Organize your work and keep every project on track.</p>
        </div>

        <button className="project-create-btn" onClick={openCreateModal}>
          <span>＋</span> Create Project
        </button>
      </div>

      <div className="project-stats">
        <div className="project-stat-card">
          <span className="stat-icon purple">▦</span>
          <div>
            <p>Total Projects</p>
            <h2>{projects.length}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <span className="stat-icon green">✓</span>
          <div>
            <p>Active Projects</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <span className="stat-icon blue">★</span>
          <div>
            <p>Completed</p>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <span className="stat-icon orange">Ⅱ</span>
          <div>
            <p>On Hold</p>
            <h2>{onHoldCount}</h2>
          </div>
        </div>
      </div>

      <div className="projects-toolbar">
        <div className="project-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter projects by status"
        >
          <option value="ALL">All Projects</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
        </select>
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <article className="project-card" key={project.id}>
            <div
              className="project-card-accent"
              style={{ background: project.color }}
            />

            <div className="project-card-content">
              <div className="project-card-top">
                <span
                  className="project-color-dot"
                  style={{ background: project.color }}
                />

                <span className={`project-status ${project.status.toLowerCase()}`}>
                  {project.status.replace("_", " ")}
                </span>
              </div>

              <h3>{project.name}</h3>
              <p className="project-description">
                {project.description || "No description added."}
              </p>

              <div className="project-card-footer">
                <span>
                  <span className="project-date-icon">◷</span>
                  {project.dueDate
                    ? new Date(`${project.dueDate}T00:00:00`).toLocaleDateString()
                    : "No due date"}
                </span>

                <div className="project-actions">
                  <button
                    type="button"
                    title="Edit project"
                    onClick={() => openEditModal(project)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    title="Delete project"
                    className="delete-project-btn"
                    onClick={() => deleteProject(project.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="project-status-control">
                <label htmlFor={`status-${project.id}`}>Update status</label>
                <select
                  id={`status-${project.id}`}
                  value={project.status}
                  onChange={(event) =>
                    updateStatus(project.id, event.target.value)
                  }
                >
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ON_HOLD">On Hold</option>
                </select>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="projects-empty">
          <div className="empty-project-icon">▦</div>
          <h3>
            {projects.length === 0 ? "No projects yet" : "No projects found"}
          </h3>
          <p>
            {projects.length === 0
              ? "Create your first project to get started."
              : "Try changing your search or status filter."}
          </p>
          {projects.length === 0 && (
            <button onClick={openCreateModal}>Create your first project</button>
          )}
        </div>
      )}

      {showModal && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="project-modal">
            <div className="project-modal-header">
              <div>
                <h2>{editingId ? "Edit Project" : "Create Project"}</h2>
                <p>Enter your project details below.</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="project-name">Project Name *</label>
              <input
                id="project-name"
                type="text"
                maxLength={80}
                placeholder="Enter project name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
              />

              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                rows="3"
                maxLength={300}
                placeholder="Describe your project..."
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />

              <div className="project-form-row">
                <div>
                  <label htmlFor="project-status">Status</label>
                  <select
                    id="project-status"
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="project-due-date">Due Date</label>
                  <input
                    id="project-due-date"
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({ ...form, dueDate: event.target.value })
                    }
                  />
                </div>
              </div>

              <label htmlFor="project-color">Project Color</label>
              <input
                id="project-color"
                className="project-color-input"
                type="color"
                value={form.color}
                onChange={(event) =>
                  setForm({ ...form, color: event.target.value })
                }
              />

              {error && <p className="project-form-error">{error}</p>}

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="project-save-btn">
                  {editingId ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
