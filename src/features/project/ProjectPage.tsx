import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../../shared/api/apiError";
import { useProject } from "./useProject";
import type {
  CreateProjectRequest,
  ProjectResponse,
  ReplaceProjectRequest,
} from "./projectTypes";

type ProjectForm = {
  projectCode: string;
  projectName: string;
  description: string;
  budgetPerPerson: string;
};

const initialForm: ProjectForm = {
  projectCode: "",
  projectName: "",
  description: "",
  budgetPerPerson: "0",
};

export default function ProjectPage() {
  const {
    projects,
    loading,
    error,
    createProject,
    replaceProject,
    deleteProject,
  } = useProject();

  const [form, setForm] = useState<ProjectForm>(initialForm);
  const [editingProjectCode, setEditingProjectCode] = useState<string | null>(
    null,
  );
  const [formError, setFormError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fieldErrors = getFieldErrors(formError);
  const isEditing = editingProjectCode !== null;

  function openCreateModal() {
    setForm(initialForm);
    setEditingProjectCode(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(project: ProjectResponse) {
    setEditingProjectCode(project.projectCode);

    setForm({
      projectCode: project.projectCode,
      projectName: project.projectName,
      description: project.description || "",
      budgetPerPerson: String(project.budgetPerPerson),
    });

    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(initialForm);
    setEditingProjectCode(null);
    setFormError(null);
  }

  function buildCreatePayload(): CreateProjectRequest {
    return {
      projectCode: form.projectCode.trim(),
      projectName: form.projectName.trim(),
      description: form.description.trim() || null,
      budgetPerPerson: Number(form.budgetPerPerson),
    };
  }

  function buildReplacePayload(): ReplaceProjectRequest {
    return {
      projectName: form.projectName.trim(),
      description: form.description.trim() || null,
      budgetPerPerson: Number(form.budgetPerPerson),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError(null);

      if (isEditing && editingProjectCode) {
        await replaceProject(editingProjectCode, buildReplacePayload());
      } else {
        await createProject(buildCreatePayload());
      }

      closeModal();
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(projectCode: string) {
    const shouldDelete = window.confirm(`Delete project ${projectCode}?`);

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteProject(projectCode);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div
        className="btn-row"
        style={{ justifyContent: "space-between", marginBottom: "16px" }}
      >
        <h1 className="page-title">Projects</h1>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          New Project
        </button>
      </div>

      <section className="card">
        <h2>All Projects</h2>

        {loading && <div className="loading">Loading projects...</div>}

        {error && <div className="error-box">{getErrorMessage(error)}</div>}

        {!loading && !error && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Project Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Budget Per Person</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => (
                  <tr key={project.projectCode}>
                    <td>{project.projectCode}</td>
                    <td>{project.projectName}</td>
                    <td>{project.description || "-"}</td>
                    <td>{project.budgetPerPerson}</td>
                    <td>
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-icon"
                          onClick={() => openEditModal(project)}
                          title="Edit"
                          aria-label="Edit"
                        >
                          &#9998;
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(project.projectCode)}
                          title="Delete"
                          aria-label="Delete"
                        >
                          &#128465;
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {projects.length === 0 && (
                  <tr>
                    <td colSpan={5}>No projects found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {isEditing
                  ? `Edit Project: ${editingProjectCode}`
                  : "Create Project"}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                X
              </button>
            </div>

            {formError ? (
              <div className="error-box">{getErrorMessage(formError)}</div>
            ) : (
              ""
            )}

            <form className="form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="field">
                  <label>Project Code</label>
                  <input
                    className="input"
                    value={form.projectCode}
                    disabled={isEditing}
                    onChange={(event) =>
                      setForm({ ...form, projectCode: event.target.value })
                    }
                  />
                  {fieldErrors.projectCode && (
                    <div className="error">{fieldErrors.projectCode}</div>
                  )}
                </div>

                <div className="field">
                  <label>Project Name</label>
                  <input
                    className="input"
                    value={form.projectName}
                    onChange={(event) =>
                      setForm({ ...form, projectName: event.target.value })
                    }
                  />
                  {fieldErrors.projectName && (
                    <div className="error">{fieldErrors.projectName}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label>Budget Per Person</label>
                  <input
                    className="input"
                    type="number"
                    value={form.budgetPerPerson}
                    onChange={(event) =>
                      setForm({ ...form, budgetPerPerson: event.target.value })
                    }
                  />
                  {fieldErrors.budgetPerPerson && (
                    <div className="error">{fieldErrors.budgetPerPerson}</div>
                  )}
                </div>

                <div className="field">
                  <label>Description</label>
                  <textarea
                    className="textarea"
                    value={form.description}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                  />
                  {fieldErrors.description && (
                    <div className="error">{fieldErrors.description}</div>
                  )}
                </div>
              </div>

              <div className="btn-row">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? isEditing
                      ? "Updating..."
                      : "Creating..."
                    : isEditing
                      ? "Update Project"
                      : "Create Project"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
