import { useState, useEffect } from "react"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import turtleIcon from "../../assets/turtle.svg"
import "./Feed.css"

export default function FeedPage({ onNavigate }) {
    const token = localStorage.getItem("token")
    const currentUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null
        } catch {
            return null
        }
    })()

    const tokenPayload = (() => {
        try {
            if (!token) return null
            return JSON.parse(atob(token.split(".")[1]))
        } catch {
            return null
        }
    })()

    const myUserId =
        currentUser?.id ||
        currentUser?._id ||
        tokenPayload?.id ||
        tokenPayload?._id ||
        tokenPayload?.userId

    const isAdmin = (currentUser?.role || tokenPayload?.role) === "admin"

    const [vlogs, setVlogs] = useState([])
    const [loading, setLoading] = useState(Boolean(token))
    const [error, setError] = useState("")
    const [authBlocked, setAuthBlocked] = useState(!token)

    const [searchQuery, setSearchQuery] = useState("")
    const [tagFilter, setTagFilter] = useState("")
    const [isTagFilterOpen, setIsTagFilterOpen] = useState(false)

    const [mostLikedIndex, setMostLikedIndex] = useState(0)
    const [allVlogsIndex, setAllVlogsIndex] = useState(0)

    const [selectedVlog, setSelectedVlog] = useState(null)
    const [loadingVlog, setLoadingVlog] = useState(false)
    const [commentText, setCommentText] = useState("")
    const [submittingComment, setSubmittingComment] = useState(false)
    const [watchError, setWatchError] = useState("")

    const [isEditingWatchVlog, setIsEditingWatchVlog] = useState(false)
    const [editWatchTitle, setEditWatchTitle] = useState("")
    const [editWatchDescription, setEditWatchDescription] = useState("")
    const [editWatchTags, setEditWatchTags] = useState("")
    const [savingWatchEdit, setSavingWatchEdit] = useState(false)
    const [deletingWatchVlog, setDeletingWatchVlog] = useState(false)

    const [subscribedIds, setSubscribedIds] = useState(() =>
        Array.isArray(currentUser?.subscribedTo)
            ? currentUser.subscribedTo.map((id) => String(id))
            : []
    )
    const [subscribing, setSubscribing] = useState(false)

    useEffect(() => {
        if (!token) {
            setAuthBlocked(true)
            setLoading(false)
            return
        }

        const fetchVlogs = async () => {
            try {
                setLoading(true)
                setError("")

                const response = await fetch("http://localhost:3000/api/vlogs?limit=50", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                const data = await response.json()

                if (!response.ok) {
                    if (response.status === 401) {
                        localStorage.removeItem("token")
                        localStorage.removeItem("user")
                        setAuthBlocked(true)
                        return
                    }
                    setError(data.error || "Could not load vlogs.")
                    return
                }

                setVlogs(data.vlogs || [])
            } catch {
                setError("Cannot connect to server. Make sure the backend is running on port 3000.")
            } finally {
                setLoading(false)
            }
        }

        fetchVlogs()
    }, [token])

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        onNavigate?.("landing")
    }

    const getLikeCount = (vlog) => {
        if (typeof vlog.likeCount === "number") return vlog.likeCount
        return Array.isArray(vlog.likes) ? vlog.likes.length : 0
    }

    const isLikedByMe = (vlog) => {
        if (!myUserId || !Array.isArray(vlog.likes)) return false
        return vlog.likes.some((id) => String(id) === String(myUserId))
    }

    const handleToggleLike = async (e, vlogId) => {
        e.stopPropagation()
        if (!token) return

        try {
            const response = await fetch(`http://localhost:3000/api/vlogs/${vlogId}/like`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const data = await response.json()
            if (!response.ok) return

            const updateVlogLikes = (item) => {
                if (item._id !== vlogId) return item
                const prevLikes = Array.isArray(item.likes) ? item.likes : []
                const nextLikes = data.liked
                    ? myUserId
                        ? [...prevLikes, myUserId]
                        : prevLikes
                    : prevLikes.filter((id) => String(id) !== String(myUserId))
                return {
                    ...item,
                    likes: nextLikes,
                    likeCount: data.likeCount,
                }
            }

            setVlogs((prev) => prev.map(updateVlogLikes))
            setSelectedVlog((prev) => (prev ? updateVlogLikes(prev) : null))
        } catch {
            setError("Could not update like.")
        }
    }

    const handleOpenVlog = async (vlog) => {
        setSelectedVlog(vlog)
        setCommentText("")
        setWatchError("")
        setIsEditingWatchVlog(false)

        try {
            setLoadingVlog(true)
            const response = await fetch(`http://localhost:3000/api/vlogs/${vlog._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const data = await response.json()
            if (response.ok && data.vlog) {
                setSelectedVlog(data.vlog)
                setVlogs((prev) =>
                    prev.map((item) =>
                        item._id === data.vlog._id
                            ? { ...item, views: data.vlog.views }
                            : item
                    )
                )
            }
        } catch {
            setWatchError("Could not refresh vlog details.")
        } finally {
            setLoadingVlog(false)
        }
    }

    const handleAddComment = async (e) => {
        e.preventDefault()
        if (!selectedVlog || !commentText.trim() || submittingComment) return
        setWatchError("")

        try {
            setSubmittingComment(true)
            const response = await fetch(
                `http://localhost:3000/api/vlogs/${selectedVlog._id}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        text: commentText.trim(),
                    }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                setWatchError(data.error || "Could not post comment.")
                return
            }

            setSelectedVlog((prev) =>
                prev
                    ? {
                          ...prev,
                          comments: [...(prev.comments || []), data.comment],
                          commentCount: data.commentCount,
                      }
                    : null
            )
            setCommentText("")
        } catch {
            setWatchError("Cannot connect to server.")
        } finally {
            setSubmittingComment(false)
        }
    }

    const handleDeleteComment = async (commentId) => {
        if (!selectedVlog) return
        setWatchError("")

        try {
            const response = await fetch(
                `http://localhost:3000/api/vlogs/${selectedVlog._id}/comments/${commentId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            const data = await response.json()

            if (!response.ok) {
                setWatchError(data.error || "Could not delete comment.")
                return
            }

            setSelectedVlog((prev) =>
                prev
                    ? {
                          ...prev,
                          comments: (prev.comments || []).filter((c) => c._id !== commentId),
                          commentCount: data.commentCount,
                      }
                    : null
            )
        } catch {
            setWatchError("Cannot connect to server.")
        }
    }

    const parseTagsInput = (rawTags) => {
        return rawTags
            .split(/[\s,]+/)
            .map((tag) => tag.replace(/^#/, "").trim())
            .filter(Boolean)
    }

    const startEditingWatchVlog = () => {
        if (!selectedVlog) return
        setEditWatchTitle(selectedVlog.title || "")
        setEditWatchDescription(selectedVlog.description || "")
        setEditWatchTags(
            Array.isArray(selectedVlog.tags) && selectedVlog.tags.length > 0
                ? selectedVlog.tags.join(", ")
                : ""
        )
        setWatchError("")
        setIsEditingWatchVlog(true)
    }

    const handleSaveWatchEdit = async (e) => {
        e.preventDefault()
        if (!selectedVlog || savingWatchEdit) return
        setWatchError("")

        if (!editWatchTitle.trim()) {
            setWatchError("Video name cannot be empty.")
            return
        }

        try {
            setSavingWatchEdit(true)
            const response = await fetch(`http://localhost:3000/api/vlogs/${selectedVlog._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: editWatchTitle.trim(),
                    description: editWatchDescription.trim(),
                    tags: parseTagsInput(editWatchTags),
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setWatchError(data.error || "Could not update vlog.")
                return
            }

            const mergedVlog = {
                ...selectedVlog,
                ...data.vlog,
                author: selectedVlog.author,
                comments: selectedVlog.comments,
            }

            setSelectedVlog(mergedVlog)
            setVlogs((prev) =>
                prev.map((item) => (item._id === mergedVlog._id ? mergedVlog : item))
            )
            setIsEditingWatchVlog(false)
        } catch {
            setWatchError("Cannot connect to server.")
        } finally {
            setSavingWatchEdit(false)
        }
    }

    const handleDeleteVlog = async (e, vlogId) => {
        e?.stopPropagation()
        if (!vlogId || deletingWatchVlog) return
        setWatchError("")

        try {
            setDeletingWatchVlog(true)
            const response = await fetch(`http://localhost:3000/api/vlogs/${vlogId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const data = await response.json()

            if (!response.ok) {
                if (selectedVlog?._id === vlogId) {
                    setWatchError(data.error || "Could not delete vlog.")
                } else {
                    setError(data.error || "Could not delete vlog.")
                }
                return
            }

            setVlogs((prev) => prev.filter((item) => item._id !== vlogId))
            if (selectedVlog?._id === vlogId) {
                setSelectedVlog(null)
                setIsEditingWatchVlog(false)
            }
        } catch {
            setWatchError("Cannot connect to server.")
        } finally {
            setDeletingWatchVlog(false)
        }
    }

    const handleToggleSubscribe = async (e, authorId) => {
        e.stopPropagation()
        if (!token || !authorId || subscribing) return
        setWatchError("")

        try {
            setSubscribing(true)
            const response = await fetch(
                `http://localhost:3000/api/users/${authorId}/subscribe`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            const data = await response.json()

            if (!response.ok) {
                setWatchError(data.error || "Could not update subscription.")
                return
            }

            const nextSubscribedIds = Array.isArray(data.subscribedTo)
                ? data.subscribedTo.map((id) => String(id))
                : data.subscribed
                  ? [...new Set([...subscribedIds, String(authorId)])]
                  : subscribedIds.filter((id) => id !== String(authorId))

            setSubscribedIds(nextSubscribedIds)

            if (currentUser) {
                localStorage.setItem(
                    "user",
                    JSON.stringify({
                        ...currentUser,
                        subscribedTo: nextSubscribedIds,
                    })
                )
            }

            const updateAuthorSubscribers = (item) => {
                const itemAuthorId = item.author?._id || item.author
                if (String(itemAuthorId) !== String(authorId)) return item
                if (typeof item.author === "object" && item.author !== null) {
                    return {
                        ...item,
                        author: {
                            ...item.author,
                            subscribers: data.subscribers,
                        },
                    }
                }
                return item
            }

            setVlogs((prev) => prev.map(updateAuthorSubscribers))
            setSelectedVlog((prev) => (prev ? updateAuthorSubscribers(prev) : null))
        } catch {
            setWatchError("Cannot connect to server.")
        } finally {
            setSubscribing(false)
        }
    }

    const normalizedSearch = searchQuery.trim().toLowerCase()
    const normalizedTag = tagFilter.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()

    const filteredVlogs = vlogs.filter((vlog) => {
        const matchesSearch =
            !normalizedSearch ||
            String(vlog.title || "").toLowerCase().includes(normalizedSearch) ||
            String(vlog.description || "").toLowerCase().includes(normalizedSearch) ||
            String(vlog.author?.fullName || "").toLowerCase().includes(normalizedSearch)

        const matchesTag =
            !normalizedTag ||
            (Array.isArray(vlog.tags) &&
                vlog.tags.some((t) => String(t).toUpperCase().includes(normalizedTag)))

        return matchesSearch && matchesTag
    })

    const mostLikedVlogs = [...vlogs].sort((a, b) => getLikeCount(b) - getLikeCount(a))

    const safeAllIndex =
        filteredVlogs.length > 0 ? allVlogsIndex % filteredVlogs.length : 0
    const safeLikedIndex =
        mostLikedVlogs.length > 0 ? mostLikedIndex % mostLikedVlogs.length : 0

    const renderVlogCard = (vlog) => {
        const liked = isLikedByMe(vlog)
        return (
            <div
                className="feed-vlog-card"
                key={vlog._id}
                onClick={() => handleOpenVlog(vlog)}
            >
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
                            onClick={(e) => handleDeleteVlog(e, vlog._id)}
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
                        onClick={(e) => handleToggleLike(e, vlog._id)}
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
                                    e.stopPropagation()
                                    setTagFilter(tag)
                                    setIsTagFilterOpen(true)
                                    setAllVlogsIndex(0)
                                }}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        )
    }

    if (authBlocked) {
        return (
            <div className="feed-page">
                <Navbar
                    button1={'Search'}
                    button2={'Login'}
                    button3={'Register'}
                    activeButton={'Search'}
                    onLogoClick={() => onNavigate?.("landing")}
                    onClick1={() => onNavigate?.("feed")}
                    onClick2={() => onNavigate?.("login")}
                    onClick3={() => onNavigate?.("register")}
                />

                <div className="feed-auth-notice">
                    <h2>Authentication Required</h2>
                    <p>You need to be logged in to view and search vlogs.</p>
                    <div className="feed-auth-actions">
                        <button
                            type="button"
                            className="feed-dark-btn"
                            onClick={() => onNavigate?.("login")}
                        >
                            Log in
                        </button>
                        <button
                            type="button"
                            className="feed-dark-btn"
                            onClick={() => onNavigate?.("register")}
                        >
                            Sign up
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const selectedComments = Array.isArray(selectedVlog?.comments) ? selectedVlog.comments : []

    return (
        <div className="feed-page">
            <Navbar
                button1={'Search'}
                button2={'Profil'}
                button3={'Logout'}
                activeButton={'Search'}
                onLogoClick={() => onNavigate?.("landing")}
                onClick1={() => onNavigate?.("feed")}
                onClick2={() => onNavigate?.("profile")}
                onClick3={handleLogout}
            />

            <div className="feed-search-area">
                <div className="feed-search-controls">
                    <div className="feed-search-pill">
                        <input
                            type="text"
                            placeholder="Search"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value)
                                setAllVlogsIndex(0)
                            }}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className="search-clear-btn"
                                onClick={() => {
                                    setSearchQuery("")
                                    setAllVlogsIndex(0)
                                }}
                                aria-label="Clear search"
                            >
                                ×
                            </button>
                        )}
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M10.5 3a7.5 7.5 0 0 1 5.96 12.05l4.24 4.25-1.41 1.41-4.25-4.24A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" />
                        </svg>
                    </div>

                    <button
                        type="button"
                        className={`hashtag-bubble-btn ${isTagFilterOpen || tagFilter ? "active" : ""}`}
                        onClick={() => setIsTagFilterOpen((prev) => !prev)}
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
                                onChange={(e) => {
                                    setTagFilter(e.target.value)
                                    setAllVlogsIndex(0)
                                }}
                            />
                            {tagFilter && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTagFilter("")
                                        setAllVlogsIndex(0)
                                    }}
                                    aria-label="Clear tag filter"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {error && <p className="feed-error-banner">{error}</p>}

            {loading ? (
                <p className="feed-loading-text">Loading vlogs...</p>
            ) : (
                <div className={`feed-main-layout ${selectedVlog ? "has-selected-vlog" : ""}`}>
                    {selectedVlog && (
                        <div
                            className="watch-vlog-backdrop"
                            onClick={() => {
                                setSelectedVlog(null)
                                setIsEditingWatchVlog(false)
                            }}
                        >
                            <div
                                className="watch-vlog-card"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    className="watch-close-btn"
                                    onClick={() => {
                                        setSelectedVlog(null)
                                        setIsEditingWatchVlog(false)
                                    }}
                                    aria-label="Close video"
                                >
                                    ×
                                </button>

                                <div className="watch-video-wrapper">
                                    <video
                                        src={selectedVlog.videoUrl}
                                        poster={selectedVlog.placeholderPhoto || undefined}
                                        controls
                                        autoPlay
                                    />
                                </div>

                                <div className="watch-header-row">
                                    <h2>{selectedVlog.title}</h2>
                                    <button
                                        type="button"
                                        className={`feed-like-btn watch-like-btn ${isLikedByMe(selectedVlog) ? "liked" : ""}`}
                                        onClick={(e) => handleToggleLike(e, selectedVlog._id)}
                                        aria-label="Like vlog"
                                    >
                                        <img src={turtleIcon} alt="Likes" />
                                        <span>{getLikeCount(selectedVlog)}</span>
                                    </button>
                                </div>

                                <div className="watch-meta-row">
                                    <div className="watch-creator-group">
                                        <button
                                            type="button"
                                            className="watch-creator-btn"
                                            onClick={() => {
                                                const creatorName = selectedVlog.author?.fullName
                                                if (creatorName) {
                                                    setSearchQuery(creatorName)
                                                    setAllVlogsIndex(0)
                                                }
                                                setSelectedVlog(null)
                                                setIsEditingWatchVlog(false)
                                            }}
                                        >
                                            By {selectedVlog.author?.fullName || "Creator"}
                                        </button>

                                        {(() => {
                                            const authorId =
                                                selectedVlog.author?._id || selectedVlog.author
                                            const isOwnVideo =
                                                myUserId &&
                                                authorId &&
                                                String(authorId) === String(myUserId)

                                            if (!authorId || isOwnVideo) return null

                                            const isSubscribed = subscribedIds.includes(
                                                String(authorId)
                                            )
                                            const subCount = selectedVlog.author?.subscribers

                                            return (
                                                <button
                                                    type="button"
                                                    className={`watch-subscribe-btn ${isSubscribed ? "subscribed" : ""}`}
                                                    onClick={(e) =>
                                                        handleToggleSubscribe(e, authorId)
                                                    }
                                                    disabled={subscribing}
                                                >
                                                    {isSubscribed ? "Subscribed" : "Subscribe"}
                                                    {typeof subCount === "number"
                                                        ? ` · ${subCount}`
                                                        : ""}
                                                </button>
                                            )
                                        })()}
                                    </div>

                                    <span>{selectedVlog.views ?? 0} views</span>
                                    {Array.isArray(selectedVlog.tags) && selectedVlog.tags.length > 0 && (
                                        <div className="feed-card-tags">
                                            <span className="tags-label">Tags:</span>
                                            {selectedVlog.tags.map((tag, idx) => (
                                                <span
                                                    key={`watch-${tag}-${idx}`}
                                                    className="feed-tag-pill"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {selectedVlog.description && (
                                    <p className="watch-description">{selectedVlog.description}</p>
                                )}

                                {(isAdmin ||
                                    (myUserId &&
                                        String(
                                            selectedVlog.author?._id || selectedVlog.author
                                        ) === String(myUserId))) && (
                                    <div className="watch-admin-bar">
                                        {!isEditingWatchVlog && (
                                            <button
                                                type="button"
                                                className="feed-dark-btn watch-admin-btn"
                                                onClick={startEditingWatchVlog}
                                            >
                                                Edit video
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="feed-dark-btn watch-admin-btn watch-delete-btn"
                                            onClick={(e) => handleDeleteVlog(e, selectedVlog._id)}
                                            disabled={deletingWatchVlog}
                                        >
                                            {deletingWatchVlog ? "Deleting..." : "Delete video"}
                                        </button>
                                    </div>
                                )}

                                {isEditingWatchVlog && (
                                    <form className="watch-edit-form" onSubmit={handleSaveWatchEdit}>
                                        <div className="watch-edit-row">
                                            <label>Video name:</label>
                                            <input
                                                type="text"
                                                value={editWatchTitle}
                                                onChange={(e) => setEditWatchTitle(e.target.value)}
                                            />
                                        </div>
                                        <div className="watch-edit-row">
                                            <label>Description:</label>
                                            <input
                                                type="text"
                                                value={editWatchDescription}
                                                onChange={(e) =>
                                                    setEditWatchDescription(e.target.value)
                                                }
                                            />
                                        </div>
                                        <div className="watch-edit-row">
                                            <label>Tags:</label>
                                            <input
                                                type="text"
                                                value={editWatchTags}
                                                onChange={(e) => setEditWatchTags(e.target.value)}
                                            />
                                        </div>
                                        <div className="watch-edit-actions">
                                            <button
                                                type="button"
                                                className="feed-dark-btn watch-admin-btn"
                                                onClick={() => setIsEditingWatchVlog(false)}
                                                disabled={savingWatchEdit}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="feed-dark-btn watch-admin-btn"
                                                disabled={savingWatchEdit}
                                            >
                                                {savingWatchEdit ? "Saving..." : "Save changes"}
                                            </button>
                                        </div>
                                    </form>
                                )}

                                <div className="watch-comments-section">
                                    <h3>
                                        {loadingVlog
                                            ? "Loading comments..."
                                            : `${selectedComments.length} Comments`}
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
                                        {selectedComments.map((comment) => {
                                            const canDelete =
                                                myUserId &&
                                                (String(comment.user?._id || comment.user) ===
                                                    String(myUserId) ||
                                                    String(
                                                        selectedVlog.author?._id ||
                                                            selectedVlog.author
                                                    ) === String(myUserId) ||
                                                    isAdmin)

                                            return (
                                                <div className="watch-comment-item" key={comment._id}>
                                                    <div className="watch-comment-body">
                                                        <span className="watch-comment-author">
                                                            {comment.user?.fullName || "User"}
                                                        </span>
                                                        <p>{comment.text}</p>
                                                    </div>
                                                    {canDelete && (
                                                        <button
                                                            type="button"
                                                            className="comment-delete-btn"
                                                            onClick={() =>
                                                                handleDeleteComment(comment._id)
                                                            }
                                                            aria-label="Delete comment"
                                                        >
                                                            ×
                                                        </button>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <section className="feed-section all-vlogs-section">
                        <h2 className="feed-section-title">VLOGURI IT</h2>

                        {filteredVlogs.length === 0 ? (
                            <p className="feed-empty-text">No vlogs found.</p>
                        ) : (
                            <>
                                <div className="feed-desktop-grid">
                                    {filteredVlogs.map((vlog) => renderVlogCard(vlog))}
                                </div>

                                <div className="feed-mobile-carousel">
                                    <button
                                        type="button"
                                        className="carousel-arrow-btn"
                                        onClick={() =>
                                            setAllVlogsIndex(
                                                (prev) =>
                                                    (prev - 1 + filteredVlogs.length) %
                                                    filteredVlogs.length
                                            )
                                        }
                                        aria-label="Previous vlog"
                                    >
                                        ‹
                                    </button>
                                    <div className="carousel-slide">
                                        {renderVlogCard(filteredVlogs[safeAllIndex])}
                                    </div>
                                    <button
                                        type="button"
                                        className="carousel-arrow-btn"
                                        onClick={() =>
                                            setAllVlogsIndex(
                                                (prev) => (prev + 1) % filteredVlogs.length
                                            )
                                        }
                                        aria-label="Next vlog"
                                    >
                                        ›
                                    </button>
                                </div>
                            </>
                        )}
                    </section>

                    <aside className="feed-section most-liked-section">
                        <h2 className="feed-section-title">MOST LIKED</h2>

                        {mostLikedVlogs.length === 0 ? (
                            <p className="feed-empty-text">No vlogs yet.</p>
                        ) : (
                            <>
                                <div className="feed-liked-stack">
                                    {mostLikedVlogs.map((vlog) => renderVlogCard(vlog))}
                                </div>

                                <div className="feed-mobile-carousel">
                                    <button
                                        type="button"
                                        className="carousel-arrow-btn"
                                        onClick={() =>
                                            setMostLikedIndex(
                                                (prev) =>
                                                    (prev - 1 + mostLikedVlogs.length) %
                                                    mostLikedVlogs.length
                                            )
                                        }
                                        aria-label="Previous popular vlog"
                                    >
                                        ‹
                                    </button>
                                    <div className="carousel-slide">
                                        {renderVlogCard(mostLikedVlogs[safeLikedIndex])}
                                    </div>
                                    <button
                                        type="button"
                                        className="carousel-arrow-btn"
                                        onClick={() =>
                                            setMostLikedIndex(
                                                (prev) => (prev + 1) % mostLikedVlogs.length
                                            )
                                        }
                                        aria-label="Next popular vlog"
                                    >
                                        ›
                                    </button>
                                </div>
                            </>
                        )}
                    </aside>
                </div>
            )}
        </div>
    )
}