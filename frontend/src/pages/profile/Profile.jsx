import { useState, useEffect } from "react"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import cameraIcon from "../../assets/camera.svg"
import "./Profile.css"

export default function ProfilePage({ onNavigate }) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null
        } catch {
            return null
        }
    })
    const [vlogs, setVlogs] = useState([])
    const [tagFilter, setTagFilter] = useState("")
    const [loadingProfile, setLoadingProfile] = useState(true)
    const [profileError, setProfileError] = useState("")

    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [videoFile, setVideoFile] = useState(null)
    const [videoPreviewUrl, setVideoPreviewUrl] = useState("")
    const [newTitle, setNewTitle] = useState("")
    const [newDescription, setNewDescription] = useState("")
    const [newTags, setNewTags] = useState("")
    const [uploading, setUploading] = useState(false)
    const [createError, setCreateError] = useState("")

    const [selectedVlog, setSelectedVlog] = useState(null)
    const [editTitle, setEditTitle] = useState("")
    const [editDescription, setEditDescription] = useState("")
    const [editTags, setEditTags] = useState("")
    const [savingEdit, setSavingEdit] = useState(false)
    const [deletingVlog, setDeletingVlog] = useState(false)
    const [modalError, setModalError] = useState("")
    const [modalSuccess, setModalSuccess] = useState("")

    const token = localStorage.getItem("token")

    useEffect(() => {
        if (!token) {
            onNavigate?.("login")
            return
        }

        const fetchProfile = async () => {
            try {
                setLoadingProfile(true)
                setProfileError("")

                const response = await fetch("http://localhost:3000/api/users/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                const data = await response.json()

                if (!response.ok) {
                    if (response.status === 401) {
                        localStorage.removeItem("token")
                        localStorage.removeItem("user")
                        onNavigate?.("login")
                        return
                    }
                    setProfileError(data.error || "Could not load profile.")
                    return
                }

                setUser(data.user)
                setVlogs(data.vlogs || [])
                localStorage.setItem("user", JSON.stringify(data.user))
            } catch {
                setProfileError("Cannot connect to server.")
            } finally {
                setLoadingProfile(false)
            }
        }

        fetchProfile()
    }, [token, onNavigate])

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        onNavigate?.("landing")
    }

    const parseTagsInput = (rawTags) => {
        return rawTags
            .split(/[\s,]+/)
            .map((tag) => tag.replace(/^#/, "").trim())
            .filter(Boolean)
    }

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (videoPreviewUrl) {
            URL.revokeObjectURL(videoPreviewUrl)
        }

        setVideoFile(file)
        setVideoPreviewUrl(URL.createObjectURL(file))
        setCreateError("")
    }

    const closeCreateModal = () => {
        if (videoPreviewUrl) {
            URL.revokeObjectURL(videoPreviewUrl)
        }
        setVideoFile(null)
        setVideoPreviewUrl("")
        setNewTitle("")
        setNewDescription("")
        setNewTags("")
        setCreateError("")
        setIsCreateOpen(false)
    }

    const handleCreateVlog = async (e) => {
        e.preventDefault()
        setCreateError("")

        if (!videoFile) {
            setCreateError("Please select a video file.")
            return
        }

        if (!newTitle.trim()) {
            setCreateError("Please enter a video name.")
            return
        }

        try {
            setUploading(true)

            const sigRes = await fetch("http://localhost:3000/api/vlogs/upload-signature", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const sigData = await sigRes.json()

            if (!sigRes.ok) {
                setCreateError(sigData.error || "Could not initialize upload.")
                return
            }

            const formData = new FormData()
            formData.append("file", videoFile)
            formData.append("api_key", sigData.apiKey)
            formData.append("timestamp", sigData.timestamp)
            formData.append("signature", sigData.signature)
            formData.append("folder", sigData.folder)

            const cloudRes = await fetch(
                `https://api.cloudinary.com/v1_1/${sigData.cloudName}/video/upload`,
                {
                    method: "POST",
                    body: formData,
                }
            )

            const cloudData = await cloudRes.json()

            if (!cloudRes.ok) {
                setCreateError(cloudData.error?.message || "Cloudinary upload failed.")
                return
            }

            const firstFrameUrl = cloudData.secure_url
                .replace("/video/upload/", "/video/upload/so_auto/")
                .replace(/\.[^/.]+$/, ".jpg")

            const createRes = await fetch("http://localhost:3000/api/vlogs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: newTitle.trim(),
                    description: newDescription.trim(),
                    videoUrl: cloudData.secure_url,
                    publicId: cloudData.public_id,
                    placeholderPhoto: firstFrameUrl,
                    tags: parseTagsInput(newTags),
                }),
            })

            const createData = await createRes.json()

            if (!createRes.ok) {
                setCreateError(createData.error || "Failed to save vlog.")
                return
            }

            setVlogs((prev) => [createData.vlog, ...prev])
            closeCreateModal()
        } catch {
            setCreateError("Upload failed. Check your connection and server.")
        } finally {
            setUploading(false)
        }
    }

    const openVlogModal = (vlog) => {
        setSelectedVlog(vlog)
        setEditTitle(vlog.title || "")
        setEditDescription(vlog.description || "")
        setEditTags(Array.isArray(vlog.tags) && vlog.tags.length > 0 ? vlog.tags.join(", ") : "")
        setModalError("")
        setModalSuccess("")
    }

    const closeVlogModal = () => {
        setSelectedVlog(null)
        setModalError("")
        setModalSuccess("")
    }

    const handleSaveVlogChanges = async (e) => {
        e.preventDefault()
        if (!selectedVlog) return
        setModalError("")
        setModalSuccess("")

        if (!editTitle.trim()) {
            setModalError("Video name cannot be empty.")
            return
        }

        try {
            setSavingEdit(true)

            const response = await fetch(`http://localhost:3000/api/vlogs/${selectedVlog._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: editTitle.trim(),
                    description: editDescription.trim(),
                    tags: parseTagsInput(editTags),
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setModalError(data.error || "Could not update vlog.")
                return
            }

            setVlogs((prev) =>
                prev.map((item) => (item._id === data.vlog._id ? data.vlog : item))
            )
            setSelectedVlog(data.vlog)
            setModalSuccess("Changes saved.")
        } catch {
            setModalError("Cannot connect to server.")
        } finally {
            setSavingEdit(false)
        }
    }

    const handleDeleteVlog = async () => {
        if (!selectedVlog) return
        setModalError("")
        setModalSuccess("")

        try {
            setDeletingVlog(true)

            const response = await fetch(`http://localhost:3000/api/vlogs/${selectedVlog._id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const data = await response.json()

            if (!response.ok) {
                setModalError(data.error || "Could not delete vlog.")
                return
            }

            setVlogs((prev) => prev.filter((item) => item._id !== selectedVlog._id))
            closeVlogModal()
        } catch {
            setModalError("Cannot connect to server.")
        } finally {
            setDeletingVlog(false)
        }
    }

    const normalizedFilter = tagFilter.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
    const filteredVlogs = normalizedFilter
        ? vlogs.filter((vlog) =>
              Array.isArray(vlog.tags) &&
              vlog.tags.some((t) => String(t).toUpperCase().includes(normalizedFilter))
          )
        : vlogs

    return (
        <div className="profile-page">
            <Navbar
                button1={'Search'}
                button2={'Profile'}
                button3={'Logout'}
                activeButton={'Profile'}
                onLogoClick={() => onNavigate?.("landing")}
                onClick1={() => onNavigate?.("feed")}
                onClick2={() => onNavigate?.("profile")}
                onClick3={handleLogout}
            />

            <div className="profile-container">
                <div className="profile-header">
                    <div className="profile-avatar">
                        <img src={cameraIcon} alt="Profile avatar" />
                    </div>
                    <div className="profile-info">
                        <h1>{user?.fullName || "User"}</h1>
                        <div className="profile-meta-row">
                            <span>Subscribers : {user?.subscribers ?? 0}</span>
                            <button
                                type="button"
                                className="dark-pill-btn"
                                onClick={() => onNavigate?.("edit-profile")}
                            >
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                <div className="profile-divider"></div>

                <div className="profile-toolbar">
                    <button
                        type="button"
                        className="dark-pill-btn toolbar-create-btn"
                        onClick={() => setIsCreateOpen(true)}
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
                            onChange={(e) => setTagFilter(e.target.value)}
                        />
                        {tagFilter && (
                            <button
                                type="button"
                                className="clear-filter-btn"
                                onClick={() => setTagFilter("")}
                                aria-label="Clear filter"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>

                {profileError && <p className="profile-status-error">{profileError}</p>}

                {loadingProfile ? (
                    <p className="profile-status-text">Loading vlogs...</p>
                ) : filteredVlogs.length === 0 ? (
                    <p className="profile-status-text">
                        {tagFilter ? "No vlogs match that tag." : "No vlogs uploaded yet."}
                    </p>
                ) : (
                    <div className="vlogs-grid">
                        {filteredVlogs.map((vlog) => (
                            <div className="vlog-card" key={vlog._id}>
                                <div
                                    className="vlog-thumbnail"
                                    onClick={() => openVlogModal(vlog)}
                                >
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
                                        onClick={() => openVlogModal(vlog)}
                                        aria-label="Vlog options"
                                    >
                                        ⋮
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {isCreateOpen && (
                <div className="profile-modal-overlay" onClick={closeCreateModal}>
                    <form
                        className="profile-modal-card"
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={handleCreateVlog}
                    >
                        <button
                            type="button"
                            className="modal-close-btn"
                            onClick={closeCreateModal}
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
            )}

            {selectedVlog && (
                <div className="profile-modal-overlay" onClick={closeVlogModal}>
                    <form
                        className="profile-modal-card"
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={handleSaveVlogChanges}
                    >
                        <button
                            type="button"
                            className="modal-close-btn"
                            onClick={closeVlogModal}
                            aria-label="Close"
                        >
                            ×
                        </button>

                        <div className="modal-left-panel preview-player-box">
                            <video
                                src={selectedVlog.videoUrl}
                                controls
                                poster={selectedVlog.placeholderPhoto || undefined}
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
                                        onClick={handleDeleteVlog}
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
                                {modalSuccess && <p className="modal-success-text">{modalSuccess}</p>}
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}