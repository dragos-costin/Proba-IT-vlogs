import searchIcon from "../../../assets/search_icon.svg";

export default function FeedSearchBar({
  searchQuery,
  onSearchChange,
  tagFilter,
  onTagChange,
  isTagFilterOpen,
  onToggleTagFilter,
}) {
  return (
    <div className="feed-search-area">
      <div className="feed-search-controls">
        <div className="feed-search-pill">
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <img
            src={searchIcon}
            alt=""
            className="feed-search-icon"
            aria-hidden="true"
          />
        </div>

        <button
          type="button"
          className={`hashtag-bubble-btn ${isTagFilterOpen || tagFilter ? "active" : ""}`}
          onClick={onToggleTagFilter}
          aria-label="Filter by tags"
        >
          #
        </button>
      </div>

      {isTagFilterOpen && (
        <div className="tag-filter-popover">
          <span className="tag-popover-title">FILTER BY TAGS</span>
          <div className="tag-popover-input-wrap">
            <input
              type="text"
              placeholder="e.g. IT"
              value={tagFilter}
              onChange={(e) => onTagChange(e.target.value)}
            />
            {tagFilter && (
              <button
                type="button"
                onClick={() => onTagChange("")}
                aria-label="Clear tag filter"
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
