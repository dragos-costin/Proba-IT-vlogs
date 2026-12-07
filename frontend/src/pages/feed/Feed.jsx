import { useState, useEffect, useMemo } from "react";
import Navbar from "../universal_assets/navbar/navbar.jsx";
import Footer from "../universal_assets/footer/footer.jsx";
import FeedSearchBar from "./components/FeedSearchBar.jsx";
import VlogSection from "./components/VlogSection.jsx";
import WatchVlogModal from "./components/WatchVlogModal.jsx";
import {
  getAuthSession,
  apiRequest,
  extractId,
  isSameId,
  getLikeCount,
} from "./utilities/feedHelper.js";
import "./Feed.css";

export default function FeedPage({ onNavigate }) {
  const { token, currentUser, myUserId, isAdmin } = getAuthSession();

  const [vlogs, setVlogs] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [authBlocked, setAuthBlocked] = useState(!token);

  const [searchQuery, setSearchQuery] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [isTagFilterOpen, setIsTagFilterOpen] = useState(false);
  const [selectedVlog, setSelectedVlog] = useState(null);

  const [subscribedIds, setSubscribedIds] = useState(() =>
    Array.isArray(currentUser?.subscribedTo)
      ? currentUser.subscribedTo.map(String)
      : [],
  );

  useEffect(() => {
    if (!token) {
      setAuthBlocked(true);
      setLoading(false);
      return;
    }

    const fetchVlogs = async () => {
      try {
        setLoading(true);
        setError("");
        const { ok, status, data } = await apiRequest("/vlogs?limit=50", {
          token,
        });

        if (!ok) {
          if (status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setAuthBlocked(true);
            return;
          }
          setError(data.error || "Could not load vlogs.");
          return;
        }

        setVlogs(data.vlogs || []);
      } catch {
        setError(
          "Cannot connect to server. Make sure the backend is running on port 3000.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVlogs();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onNavigate?.("landing");
  };

  const handleToggleLike = async (e, vlogId) => {
    e.stopPropagation();
    if (!token) return;

    try {
      const { ok, data } = await apiRequest(`/vlogs/${vlogId}/like`, {
        token,
        method: "POST",
      });
      if (!ok) return;

      const applyLike = (item) => {
        if (item._id !== vlogId) return item;
        const prevLikes = Array.isArray(item.likes) ? item.likes : [];
        const nextLikes = data.liked
          ? myUserId
            ? [...prevLikes, myUserId]
            : prevLikes
          : prevLikes.filter((id) => !isSameId(id, myUserId));

        return { ...item, likes: nextLikes, likeCount: data.likeCount };
      };

      setVlogs((prev) => prev.map(applyLike));
      setSelectedVlog((prev) => (prev ? applyLike(prev) : null));
    } catch {
      setError("Could not update like.");
    }
  };

  const handleDeleteVlog = async (e, vlogId) => {
    e?.stopPropagation();
    if (!vlogId) return null;

    try {
      const { ok, data } = await apiRequest(`/vlogs/${vlogId}`, {
        token,
        method: "DELETE",
      });

      if (!ok) {
        const msg = data.error || "Could not delete vlog.";
        if (selectedVlog?._id !== vlogId) setError(msg);
        return msg;
      }

      setVlogs((prev) => prev.filter((item) => item._id !== vlogId));
      if (selectedVlog?._id === vlogId) setSelectedVlog(null);
      return null;
    } catch {
      const msg = "Cannot connect to server.";
      if (selectedVlog?._id !== vlogId) setError(msg);
      return msg;
    }
  };

  const handleVlogUpdated = (updatedVlog, { syncViewsOnly = false } = {}) => {
    setSelectedVlog(updatedVlog);
    setVlogs((prev) =>
      prev.map((item) => {
        if (item._id !== updatedVlog._id) return item;
        return syncViewsOnly
          ? { ...item, views: updatedVlog.views }
          : updatedVlog;
      }),
    );
  };

  const handleSubscriptionUpdated = (authorId, data) => {
    const nextIds = Array.isArray(data.subscribedTo)
      ? data.subscribedTo.map(String)
      : data.subscribed
        ? [...new Set([...subscribedIds, String(authorId)])]
        : subscribedIds.filter((id) => id !== String(authorId));

    setSubscribedIds(nextIds);

    if (currentUser) {
      localStorage.setItem(
        "user",
        JSON.stringify({ ...currentUser, subscribedTo: nextIds }),
      );
    }

    const updateSubscribers = (item) => {
      if (!isSameId(extractId(item.author), authorId)) return item;
      if (typeof item.author === "object" && item.author !== null) {
        return {
          ...item,
          author: { ...item.author, subscribers: data.subscribers },
        };
      }
      return item;
    };

    setVlogs((prev) => prev.map(updateSubscribers));
    setSelectedVlog((prev) => (prev ? updateSubscribers(prev) : null));
  };

  const filteredVlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const tag = tagFilter.replace(/^#/, "").toUpperCase();

    return vlogs.filter((vlog) => {
      const matchesSearch =
        !query ||
        String(vlog.title || "")
          .toLowerCase()
          .includes(query) ||
        String(vlog.description || "")
          .toLowerCase()
          .includes(query) ||
        String(vlog.author?.fullName || "")
          .toLowerCase()
          .includes(query);

      const matchesTag =
        !tag ||
        (Array.isArray(vlog.tags) &&
          vlog.tags.some((t) => String(t).toUpperCase().includes(tag)));

      return matchesSearch && matchesTag;
    });
  }, [vlogs, searchQuery, tagFilter]);

  const mostLikedVlogs = useMemo(
    () => [...vlogs].sort((a, b) => getLikeCount(b) - getLikeCount(a)),
    [vlogs],
  );

  if (authBlocked) {
    return (
      <div className="feed-page">
        <Navbar
          button1="Search"
          button2="Login"
          button3="Register"
          activeButton="Search"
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
        <Footer />
      </div>
    );
  }

  const sharedCardProps = {
    myUserId,
    isAdmin,
    onOpen: setSelectedVlog,
    onToggleLike: handleToggleLike,
    onDelete: handleDeleteVlog,
    onSelectTag: (tag) => {
      setTagFilter(tag);
      setIsTagFilterOpen(true);
    },
  };

  return (
    <div className="feed-page">
      <Navbar
        button1="Search"
        button2="Profile"
        button3="Logout"
        activeButton="Search"
        onLogoClick={() => onNavigate?.("landing")}
        onClick1={() => onNavigate?.("feed")}
        onClick2={() => onNavigate?.("profile")}
        onClick3={handleLogout}
      />

      <FeedSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        tagFilter={tagFilter}
        onTagChange={setTagFilter}
        isTagFilterOpen={isTagFilterOpen}
        onToggleTagFilter={() => setIsTagFilterOpen((prev) => !prev)}
      />

      {error && <p className="feed-error-banner">{error}</p>}

      {loading ? (
        <p className="feed-loading-text">Loading vlogs...</p>
      ) : (
        <div
          className={`feed-main-layout ${selectedVlog ? "has-selected-vlog" : ""}`}
        >
          <WatchVlogModal
            vlog={selectedVlog}
            token={token}
            myUserId={myUserId}
            isAdmin={isAdmin}
            subscribedIds={subscribedIds}
            onClose={() => setSelectedVlog(null)}
            onToggleLike={handleToggleLike}
            onDeleteVlog={handleDeleteVlog}
            onFilterByCreator={(creatorName) => {
              if (creatorName) setSearchQuery(creatorName);
              setSelectedVlog(null);
            }}
            onVlogUpdated={handleVlogUpdated}
            onSubscriptionUpdated={handleSubscriptionUpdated}
          />

          <VlogSection
            title="VLOGURI IT"
            sectionClass="all-vlogs-section"
            desktopListClass="feed-desktop-grid"
            emptyText="No vlogs found."
            vlogs={filteredVlogs}
            resetKey={`${searchQuery}-${tagFilter}`}
            prevAriaLabel="Previous vlog"
            nextAriaLabel="Next vlog"
            cardProps={sharedCardProps}
          />

          <VlogSection
            title="MOST LIKED"
            sectionClass="most-liked-section"
            desktopListClass="feed-liked-stack"
            emptyText="No vlogs yet."
            vlogs={mostLikedVlogs}
            prevAriaLabel="Previous popular vlog"
            nextAriaLabel="Next popular vlog"
            cardProps={sharedCardProps}
          />
        </div>
      )}
      <Footer />
    </div>
  );
}
