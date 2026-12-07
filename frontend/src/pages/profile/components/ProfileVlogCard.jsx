export default function ProfileVlogCard({ vlog, onSelect }) {
  return (
    <div className="vlog-card">
      <div className="vlog-thumbnail" onClick={() => onSelect(vlog)}>
        {vlog.placeholderPhoto ? (
          <img src={vlog.placeholderPhoto} alt={vlog.title} />
        ) : (
          <video src={vlog.videoUrl} preload="metadata" muted />
        )}
        <div className="thumbnail-play-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="6,4 20,12 6,20" />
          </svg>
        </div>
      </div>

      <div className="vlog-card-footer">
        <div className="vlog-card-meta">
          <p className="vlog-card-title">{vlog.title}</p>
          <span className="vlog-card-views">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <polygon points="2,1 11,6 2,11" />
            </svg>
            {vlog.views ?? 0}
          </span>
        </div>
        <button
          type="button"
          className="vlog-dots-btn"
          onClick={() => onSelect(vlog)}
          aria-label="Vlog options"
        >
          ⋮
        </button>
      </div>
    </div>
  );
}
