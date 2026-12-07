import { useState } from "react";
import { apiRequest, parseTagsInput } from "../utilities/profileHelper.js";

export default function EditVlogModal({
  vlog,
  token,
  onClose,
  onVlogUpdated,
  onVlogDeleted,
}) {
  const [editTitle, setEditTitle] = useState(vlog.title || "");
  const [editDescription, setEditDescription] = useState(
    vlog.description || "",
  );
  const [editTags, setEditTags] = useState(
    Array.isArray(vlog.tags) && vlog.tags.length > 0
      ? vlog.tags.join(", ")
      : "",
  );
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingVlog, setDeletingVlog] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError("");
    setModalSuccess("");

    if (!editTitle.trim()) {
      setModalError("Video name cannot be empty.");
      return;
    }

    try {
      setSavingEdit(true);
      const { ok, data } = await apiRequest(`/vlogs/${vlog._id}`, {
        token,
        method: "PATCH",
        body: {
          title: editTitle.trim(),
          description: editDescription.trim(),
          tags: parseTagsInput(editTags),
        },
      });

      if (!ok) {
        setModalError(data.error || "Could not update vlog.");
        return;
      }

      onVlogUpdated(data.vlog);
      setModalSuccess("Changes saved.");
    } catch {
      setModalError("Cannot connect to server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    setModalError("");
    setModalSuccess("");

    try {
      setDeletingVlog(true);
      const { ok, data } = await apiRequest(`/vlogs/${vlog._id}`, {
        token,
        method: "DELETE",
      });

      if (!ok) {
        setModalError(data.error || "Could not delete vlog.");
        return;
      }

      onVlogDeleted(vlog._id);
      onClose();
    } catch {
      setModalError("Cannot connect to server.");
    } finally {
      setDeletingVlog(false);
    }
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <form
        className="profile-modal-card"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="modal-left-panel preview-player-box">
          <video
            src={vlog.videoUrl}
            controls
            poster={vlog.placeholderPhoto || undefined}
          />
        </div>

        <div className="modal-right-panel">
          <div className="modal-field-row">
            <label>Video name:</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
          </div>

          <div className="modal-field-row">
            <label>Description:</label>
            <input
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </div>

          <div className="modal-field-row">
            <label>Tags:</label>
            <input
              type="text"
              placeholder="NONE"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
            />
          </div>

          <div className="modal-actions-area">
            <div className="modal-dual-buttons">
              <button
                type="button"
                className="dark-pill-btn modal-submit-btn"
                onClick={handleDelete}
                disabled={deletingVlog || savingEdit}
              >
                {deletingVlog ? "Deleting..." : "Delete video"}
              </button>
              <button
                type="submit"
                className="dark-pill-btn modal-submit-btn"
                disabled={savingEdit || deletingVlog}
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
            {modalError && <p className="modal-error-text">{modalError}</p>}
            {modalSuccess && (
              <p className="modal-success-text">{modalSuccess}</p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
