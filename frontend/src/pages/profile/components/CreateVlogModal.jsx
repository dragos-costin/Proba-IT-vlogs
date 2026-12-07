import { useState, useEffect } from "react";
import { uploadVlogWithCloudinary } from "../utilities/profileHelper.js";

export default function CreateVlogModal({ token, onClose, onVlogCreated }) {
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newTags, setNewTags] = useState("");
  const [uploading, setUploading] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    return () => {
      if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    };
  }, [videoPreviewUrl]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    setCreateError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreateError("");

    if (!videoFile) {
      setCreateError("Please select a video file.");
      return;
    }
    if (!newTitle.trim()) {
      setCreateError("Please enter a video name.");
      return;
    }

    try {
      setUploading(true);
      const createdVlog = await uploadVlogWithCloudinary({
        token,
        videoFile,
        title: newTitle,
        description: newDescription,
        tags: newTags,
      });
      onVlogCreated(createdVlog);
      onClose();
    } catch (err) {
      setCreateError(
        err.message || "Upload failed. Check your connection and server.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <form
        className="profile-modal-card"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="modal-left-panel upload-dropzone">
          {videoPreviewUrl ? (
            <div className="upload-preview-wrapper">
              <video src={videoPreviewUrl} controls />
              <label className="upload-outline-btn">
                Change video
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  hidden
                />
              </label>
            </div>
          ) : (
            <label className="upload-outline-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6h-1.5v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5z" />
              </svg>
              Upload video
              <input
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                hidden
              />
            </label>
          )}
        </div>

        <div className="modal-right-panel">
          <div className="modal-field-row">
            <label>Video name:</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>

          <div className="modal-field-row">
            <label>Description:</label>
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </div>

          <div className="modal-field-row">
            <label>Tags:</label>
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
            />
          </div>

          <div className="modal-actions-area">
            <button
              type="submit"
              className="dark-pill-btn modal-submit-btn"
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Post vlog"}
            </button>
            {createError && <p className="modal-error-text">{createError}</p>}
          </div>
        </div>
      </form>
    </div>
  );
}
