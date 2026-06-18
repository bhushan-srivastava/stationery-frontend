import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../../shared/api/apiError";
import { useStationery } from "./useStationery";
import type {
  CreateStationeryItemRequest,
  ReplaceStationeryItemRequest,
  StationeryItemResponse,
} from "./stationeryTypes";

type StationeryForm = {
  itemCode: string;
  itemName: string;
  category: string;
  description: string;
  availableQuantity: string;
  unitPrice: string;
};

const initialForm: StationeryForm = {
  itemCode: "",
  itemName: "",
  category: "",
  description: "",
  availableQuantity: "0",
  unitPrice: "0",
};

export default function StationeryPage() {
  const { items, loading, error, createItem, replaceItem, deleteItem } =
    useStationery();

  const [form, setForm] = useState<StationeryForm>(initialForm);
  const [editingItemCode, setEditingItemCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fieldErrors = getFieldErrors(formError);
  const isEditing = editingItemCode !== null;

  function openCreateModal() {
    setForm(initialForm);
    setEditingItemCode(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: StationeryItemResponse) {
    setEditingItemCode(item.itemCode);

    setForm({
      itemCode: item.itemCode,
      itemName: item.itemName,
      category: item.category,
      description: item.description || "",
      availableQuantity: String(item.availableQuantity),
      unitPrice: String(item.unitPrice),
    });

    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(initialForm);
    setEditingItemCode(null);
    setFormError(null);
  }

  function buildCreatePayload(): CreateStationeryItemRequest {
    return {
      itemCode: form.itemCode.trim(),
      itemName: form.itemName.trim(),
      category: form.category.trim(),
      description: form.description.trim() || null,
      availableQuantity: Number(form.availableQuantity),
      unitPrice: Number(form.unitPrice),
    };
  }

  function buildReplacePayload(): ReplaceStationeryItemRequest {
    return {
      itemName: form.itemName.trim(),
      category: form.category.trim(),
      description: form.description.trim() || null,
      availableQuantity: Number(form.availableQuantity),
      unitPrice: Number(form.unitPrice),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError(null);

      if (isEditing && editingItemCode) {
        await replaceItem(editingItemCode, buildReplacePayload());
      } else {
        await createItem(buildCreatePayload());
      }

      closeModal();
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(itemCode: string) {
    const shouldDelete = window.confirm(`Delete stationery item ${itemCode}?`);

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteItem(itemCode);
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
        <h1 className="page-title">Stationery</h1>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          New Item
        </button>
      </div>

      <section className="card">
        <h2>All Stationery Items</h2>

        {loading && <div className="loading">Loading stationery items...</div>}

        {error && <div className="error-box">{getErrorMessage(error)}</div>}

        {!loading && !error && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item Code</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Available Quantity</th>
                  <th>Unit Price</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.itemCode}>
                    <td>{item.itemCode}</td>
                    <td>{item.itemName}</td>
                    <td>{item.category}</td>
                    <td>{item.description || "-"}</td>
                    <td>{item.availableQuantity}</td>
                    <td>{item.unitPrice}</td>
                    <td>
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn btn-icon"
                          onClick={() => openEditModal(item)}
                          title="Edit"
                          aria-label="Edit"
                        >
                          &#9998;
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(item.itemCode)}
                          title="Delete"
                          aria-label="Delete"
                        >
                          &#128465;
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td colSpan={7}>No stationery items found.</td>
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
                {isEditing ? `Edit Item: ${editingItemCode}` : "Create Item"}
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
                  <label>Item Code</label>
                  <input
                    className="input"
                    value={form.itemCode}
                    disabled={isEditing}
                    onChange={(event) =>
                      setForm({ ...form, itemCode: event.target.value })
                    }
                  />
                  {fieldErrors.itemCode && (
                    <div className="error">{fieldErrors.itemCode}</div>
                  )}
                </div>

                <div className="field">
                  <label>Item Name</label>
                  <input
                    className="input"
                    value={form.itemName}
                    onChange={(event) =>
                      setForm({ ...form, itemName: event.target.value })
                    }
                  />
                  {fieldErrors.itemName && (
                    <div className="error">{fieldErrors.itemName}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label>Category</label>
                  <input
                    className="input"
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                  />
                  {fieldErrors.category && (
                    <div className="error">{fieldErrors.category}</div>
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

              <div className="form-row">
                <div className="field">
                  <label>Available Quantity</label>
                  <input
                    className="input"
                    type="number"
                    value={form.availableQuantity}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        availableQuantity: event.target.value,
                      })
                    }
                  />
                  {fieldErrors.availableQuantity && (
                    <div className="error">{fieldErrors.availableQuantity}</div>
                  )}
                </div>

                <div className="field">
                  <label>Unit Price</label>
                  <input
                    className="input"
                    type="number"
                    value={form.unitPrice}
                    onChange={(event) =>
                      setForm({ ...form, unitPrice: event.target.value })
                    }
                  />
                  {fieldErrors.unitPrice && (
                    <div className="error">{fieldErrors.unitPrice}</div>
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
                      ? "Update Item"
                      : "Create Item"}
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
