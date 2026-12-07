import { useState, useEffect } from "react";
import turtleIcon from "../../../assets/turtle.svg";
import {
  apiRequest,
  extractId,
  isSameId,
  getLikeCount,
  isLikedByMe,
} from "../utilities/feedHelper.js";

export default function WatchVlogModal({
  vlog,
  token,
  myUserId,
  isAdmin,
  subscribedIds,
  onClose,
  onToggleLike,
  onDeleteVlog,
  onFilterByCreator,
  onVlogUpdated,
  onSubscriptionUpdated,
}) {
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [watchError, setWatchError] = useState("");

  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTags, setEditTags] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    if (!vlog?._id || !token) return;
    let cancelled = false;

    const fetchDetails = async () => {
      setLoadingDetails(true);
      setWatchError("");
      try {
        const { ok, data } = await apiRequest(`/vlogs/${vlog._id}`, { token });
        if (!cancelled && ok && data.vlog) {
          onVlogUpdated(data.vlog, { syncViewsOnly: true });
        }
      } catch {
        if (!cancelled) setWatchError("Could not refresh vlog details.");
      } finally {
        if (!cancelled) setLoadingDetails(false);
      }
    };

    fetchDetails();
    return () => {
      cancelled = true;
    };
  }, [vlog?._id, token]);

  if (!vlog) return null;

  const authorId = extractId(vlog.author);
  const isOwnVideo = isSameId(authorId, myUserId);
  const canManageVideo = isAdmin || isOwnVideo;
  const isSubscribed = Boolean(
    authorId && subscribedIds.includes(String(authorId)),
  );
  const subCount = vlog.author?.subscribers;
  const comments = Array.isArray(vlog.comments) ? vlog.comments : [];

  const startEditing = () => {
    setEditTitle(vlog.title || "");
    setEditDescription(vlog.description || "");
    setEditTags(Array.isArray(vlog.tags) ? vlog.tags.join(", ") : "");
    setWatchError("");
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (savingEdit) return;
    if (!editTitle.trim()) {
      setWatchError("Video name cannot be empty.");
      return;
    }

    try {
      setSavingEdit(true);
      setWatchError("");
      const tags = editTags
        .split(",")
        .map((t) => t.replace(/^#/, "").trim())
        .filter(Boolean);

      const { ok, data } = await apiRequest(`/vlogs/${vlog._id}`, {
        token,
        method: "PATCH",
        body: {
          title: editTitle.trim(),
          description: editDescription.trim(),
          tags,
        },
      });

      if (!ok) {
        setWatchError(data.error || "Could not update vlog.");
        return;
      }

      onVlogUpdated({
        ...vlog,
        ...data.vlog,
        author: vlog.author,
        comments: vlog.comments,
      });
      setIsEditing(false);
    } catch {
      setWatchError("Cannot connect to server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (deleting) return;
    setDeleting(true);
    const errorMsg = await onDeleteVlog(e, vlog._id);
    if (errorMsg) {
      setWatchError(errorMsg);
      setDeleting(false);
    }
  };

  const handleSubscribe = async (e) => {
    e.stopPropagation();
    if (!token || !authorId || subscribing) return;

    try {
      setSubscribing(true);
      setWatchError("");
      const { ok, data } = await apiRequest(`/users/${authorId}/subscribe`, {
        token,
        method: "POST",
      });

      if (!ok) {
        setWatchError(data.error || "Could not update subscription.");
        return;
      }

      onSubscriptionUpdated(authorId, data);
    } catch {
      setWatchError("Cannot connect to server.");
    } finally {
      setSubscribing(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;

    try {
      setSubmittingComment(true);
      setWatchError("");
      const { ok, data } = await apiRequest(`/vlogs/${vlog._id}/comments`, {
        token,
        method: "POST",
        body: { text: commentText.trim() },
      });

      if (!ok) {
        setWatchError(data.error || "Could not post comment.");
        return;
      }

      onVlogUpdated({
        ...vlog,
        comments: [...comments, data.comment],
        commentCount: data.commentCount,
      });
      setCommentText("");
    } catch {
      setWatchError("Cannot connect to server.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      setWatchError("");
      const { ok, data } = await apiRequest(
        `/vlogs/${vlog._id}/comments/${commentId}`,
        { token, method: "DELETE" },
      );

      if (!ok) {
        setWatchError(data.error || "Could not delete comment.");
        return;
      }

      onVlogUpdated({
        ...vlog,
        comments: comments.filter((c) => c._id !== commentId),
        commentCount: data.commentCount,
      });
    } catch {
      setWatchError("Cannot connect to server.");
    }
  };

  return (
    <div className="watch-vlog-backdrop" onClick={onClose}>
      <div className="watch-vlog-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="watch-close-btn"
          onClick={onClose}
          aria-label="Close video"
        >
          ×
        </button>

        <div className="watch-video-wrapper">
          <video
            src={vlog.videoUrl}
            poster={vlog.placeholderPhoto || undefined}
            controls
            autoPlay
          />
        </div>

        <div className="watch-header-row">
          <h2>{vlog.title}</h2>
          <button
            type="button"
            className={`feed-like-btn watch-like-btn ${isLikedByMe(vlog, myUserId) ? "liked" : ""}`}
            onClick={(e) => onToggleLike(e, vlog._id)}
            aria-label="Like vlog"
          >
            <img src={turtleIcon} alt="Likes" />
            <span>{getLikeCount(vlog)}</span>
          </button>
        </div>

        <div className="watch-meta-row">
          <div className="watch-creator-group">
            <button
              type="button"
              className="watch-creator-btn"
              onClick={() => onFilterByCreator(vlog.author?.fullName)}
            >
              By {vlog.author?.fullName || "Creator"}
            </button>

            {authorId && !isOwnVideo && (
              <button
                type="button"
                className={`watch-subscribe-btn ${isSubscribed ? "subscribed" : ""}`}
                onClick={handleSubscribe}
                disabled={subscribing}
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
                {typeof subCount === "number" ? ` · ${subCount}` : ""}
              </button>
            )}
          </div>

          <span>{vlog.views ?? 0} views</span>

          {Array.isArray(vlog.tags) && vlog.tags.length > 0 && (
            <div className="feed-card-tags">
              <span className="tags-label">Tags:</span>
              {vlog.tags.map((tag, idx) => (
                <span key={`watch-${tag}-${idx}`} className="feed-tag-pill">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {vlog.description && (
          <p className="watch-description">{vlog.description}</p>
        )}

        {canManageVideo && (
          <div className="watch-admin-bar">
            {!isEditing && (
              <button
                type="button"
                className="feed-dark-btn watch-admin-btn"
                onClick={startEditing}
              >
                Edit video
              </button>
            )}
            <button
              type="button"
              className="feed-dark-btn watch-admin-btn watch-delete-btn"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete video"}
            </button>
          </div>
        )}

        {isEditing && (
          <form className="watch-edit-form" onSubmit={handleSaveEdit}>
            <div className="watch-edit-row">
              <label>Video name:</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div className="watch-edit-row">
              <label>Description:</label>
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            <div className="watch-edit-row">
              <label>Tags:</label>
              <input
                type="text"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
              />
            </div>
            <div className="watch-edit-actions">
              <button
                type="button"
                className="feed-dark-btn watch-admin-btn"
                onClick={() => setIsEditing(false)}
                disabled={savingEdit}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="feed-dark-btn watch-admin-btn"
                disabled={savingEdit}
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}

        <div className="watch-comments-section">
          <h3>
            {loadingDetails
              ? "Loading comments..."
              : `${comments.length} Comments`}
          </h3>

          <form className="watch-comment-form" onSubmit={handleAddComment}>
            <input
              type="text"
              placeholder="Leave a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={submittingComment}
            />
          </form>

          {watchError && <p className="watch-error-text">{watchError}</p>}

          <div className="watch-comments-list">
            {comments.map((comment) => {
              const canDeleteComment =
                isAdmin ||
                isOwnVideo ||
                isSameId(extractId(comment.user), myUserId);

              return (
                <div className="watch-comment-item" key={comment._id}>
                  <div className="watch-comment-body">
                    <span className="watch-comment-author">
                      {comment.user?.fullName || "User"}
                    </span>
                    <p>{comment.text}</p>
                  </div>
                  {canDeleteComment && (
                    <button
                      type="button"
                      className="comment-delete-btn"
                      onClick={() => handleDeleteComment(comment._id)}
                      aria-label="Delete comment"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
