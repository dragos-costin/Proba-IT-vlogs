export default function ProfileToolbar({
  tagFilter,
  onTagFilterChange,
  onOpenCreate,
}) {
  return (
    <div className="profile-toolbar">
      <button
        type="button"
        className="dark-pill-btn toolbar-create-btn"
        onClick={onOpenCreate}
      >
        Create Post
      </button>

      <h2 className="toolbar-title">My Vlogs</h2>

      <div className="tag-filter-bar">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
        </svg>
        <input
          type="text"
          placeholder="Filter by tag..."
          value={tagFilter}
          onChange={(e) => onTagFilterChange(e.target.value)}
        />
        {tagFilter && (
          <button
            type="button"
            className="clear-filter-btn"
            onClick={() => onTagFilterChange("")}
            aria-label="Clear filter"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
