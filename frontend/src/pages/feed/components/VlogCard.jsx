import turtleIcon from "../../../assets/turtle.svg";
import { getLikeCount, isLikedByMe } from "../utilities/feedHelper.js";

export default function VlogCard({
  vlog,
  myUserId,
  isAdmin,
  onOpen,
  onToggleLike,
  onDelete,
  onSelectTag,
}) {
  const liked = isLikedByMe(vlog, myUserId);

  return (
    <div className="feed-vlog-card" onClick={() => onOpen(vlog)}>
      <div className="feed-card-thumb">
        {vlog.placeholderPhoto ? (
          <img src={vlog.placeholderPhoto} alt={vlog.title} />
        ) : (
          <video src={vlog.videoUrl} preload="metadata" muted />
        )}

        {isAdmin && (
          <button
            type="button"
            className="admin-card-delete-btn"
            onClick={(e) => onDelete(e, vlog._id)}
            aria-label="Delete vlog"
          >
            ×
          </button>
        )}
      </div>

      <div className="feed-card-title-row">
        <h3 className="feed-card-title">{vlog.title}</h3>
        <button
          type="button"
          className={`feed-like-btn ${liked ? "liked" : ""}`}
          onClick={(e) => onToggleLike(e, vlog._id)}
          aria-label="Like vlog"
        >
          <img src={turtleIcon} alt="Likes" />
          <span>{getLikeCount(vlog)}</span>
        </button>
      </div>

      <span className="feed-card-views">{vlog.views ?? 0} views</span>

      {Array.isArray(vlog.tags) && vlog.tags.length > 0 && (
        <div className="feed-card-tags">
          <span className="tags-label">Tags:</span>
          {vlog.tags.map((tag, idx) => (
            <button
              type="button"
              key={`${vlog._id}-${tag}-${idx}`}
              className="feed-tag-pill"
              onClick={(e) => {
                e.stopPropagation();
                onSelectTag(tag);
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
