import hashtagIcon from "../../../assets/hashtag.svg";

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
        <img
          src={hashtagIcon}
          alt=""
          className="profile-filter-icon"
          aria-hidden="true"
        />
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
