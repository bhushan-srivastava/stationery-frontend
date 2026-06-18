import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../../shared/api/apiError";
import { useUser } from "./useUser";
import type {
  CreateUserRequest,
  ReplaceUserRequest,
  UserGrade,
  UserResponse,
  UserRole,
} from "./userTypes";

const roleOptions: UserRole[] = ["EMPLOYEE", "ADMIN"];

const gradeOptions: UserGrade[] = [
  "A3",
  "A4",
  "A5",
  "B1",
  "B2",
  "C1",
  "C2",
  "D1",
  "D2",
  "E1",
  "E2",
  "F1",
  "F2",
];

type UserForm = {
  employeeCode: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade: UserGrade;
  projectCode: string;
};

const initialForm: UserForm = {
  employeeCode: "",
  fullName: "",
  email: "",
  role: "EMPLOYEE",
  grade: "A4",
  projectCode: "PRJ001",
};

export default function UserPage() {
  const { users, loading, error, createUser, replaceUser, deleteUser } =
    useUser();

  const [form, setForm] = useState<UserForm>(initialForm);
  const [editingEmployeeCode, setEditingEmployeeCode] = useState<string | null>(
    null,
  );
  const [formError, setFormError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fieldErrors = getFieldErrors(formError);
  const isEditing = editingEmployeeCode !== null;

  function openCreateModal() {
    setForm(initialForm);
    setEditingEmployeeCode(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(user: UserResponse) {
    setEditingEmployeeCode(user.employeeCode);

    setForm({
      employeeCode: user.employeeCode,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      grade: user.grade || "A4",
      projectCode: user.projectCode || "",
    });

    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(initialForm);
    setEditingEmployeeCode(null);
    setFormError(null);
  }

  function buildCreatePayload(): CreateUserRequest {
    return {
      employeeCode: form.employeeCode.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      role: form.role,
      grade: form.grade,
      projectCode: form.role === "ADMIN" ? null : form.projectCode.trim(),
    };
  }

  function buildReplacePayload(): ReplaceUserRequest {
    return {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      role: form.role,
      grade: form.grade,
      projectCode: form.role === "ADMIN" ? null : form.projectCode.trim(),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError(null);

      if (isEditing && editingEmployeeCode) {
        await replaceUser(editingEmployeeCode, buildReplacePayload());
      } else {
        await createUser(buildCreatePayload());
      }

      closeModal();
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(employeeCode: string) {
    const shouldDelete = window.confirm(`Delete user ${employeeCode}?`);

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteUser(employeeCode);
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
        <h1 className="page-title">Users</h1>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          New User
        </button>
      </div>

      <section className="card">
        <h2>All Users</h2>

        {loading && <div className="loading">Loading users...</div>}

        {error && <div className="error-box">{getErrorMessage(error)}</div>}

        {!loading && !error && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Grade</th>
                  <th>Project</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.employeeCode}>
                    <td>{user.employeeCode}</td>
                    <td>{user.fullName}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.grade || "-"}</td>
                    <td>{user.projectCode || "-"}</td>
                    <td>
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn btn-icon"
                          onClick={() => openEditModal(user)}
                          title="Edit"
                          aria-label="Edit"
                        >
                          &#9998;
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(user.employeeCode)}
                          title="Delete"
                          aria-label="Delete"
                        >
                          &#128465;
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan={7}>No users found.</td>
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
                  ? `Edit User: ${editingEmployeeCode}`
                  : "Create User"}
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
                  <label>Employee Code</label>
                  <input
                    className="input"
                    value={form.employeeCode}
                    disabled={isEditing}
                    onChange={(event) =>
                      setForm({ ...form, employeeCode: event.target.value })
                    }
                  />
                  {fieldErrors.employeeCode && (
                    <div className="error">{fieldErrors.employeeCode}</div>
                  )}
                </div>

                <div className="field">
                  <label>Full Name</label>
                  <input
                    className="input"
                    value={form.fullName}
                    onChange={(event) =>
                      setForm({ ...form, fullName: event.target.value })
                    }
                  />
                  {fieldErrors.fullName && (
                    <div className="error">{fieldErrors.fullName}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label>Email</label>
                  <input
                    className="input"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                  />
                  {fieldErrors.email && (
                    <div className="error">{fieldErrors.email}</div>
                  )}
                </div>

                <div className="field">
                  <label>Role</label>
                  <select
                    className="select"
                    value={form.role}
                    onChange={(event) => {
                      const selectedRole = event.target.value as UserRole;

                      setForm({
                        ...form,
                        role: selectedRole,
                        projectCode:
                          selectedRole === "ADMIN"
                            ? ""
                            : form.projectCode || "PRJ001",
                      });
                    }}
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.role && (
                    <div className="error">{fieldErrors.role}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label>Grade</label>
                  <select
                    className="select"
                    value={form.grade}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        grade: event.target.value as UserGrade,
                      })
                    }
                  >
                    {gradeOptions.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.grade && (
                    <div className="error">{fieldErrors.grade}</div>
                  )}
                </div>

                <div className="field">
                  <label>Project Code</label>
                  <input
                    className="input"
                    value={form.projectCode}
                    disabled={form.role === "ADMIN"}
                    onChange={(event) =>
                      setForm({ ...form, projectCode: event.target.value })
                    }
                  />
                  {fieldErrors.projectCode && (
                    <div className="error">{fieldErrors.projectCode}</div>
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
                      ? "Update User"
                      : "Create User"}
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
