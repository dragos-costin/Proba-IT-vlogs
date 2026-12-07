import { useState, useEffect, useMemo } from "react";
import Navbar from "../universal_assets/navbar/navbar.jsx";
import Footer from "../universal_assets/footer/footer.jsx";
import ProfileHeader from "./components/ProfileHeader.jsx";
import ProfileToolbar from "./components/ProfileToolbar.jsx";
import ProfileVlogCard from "./components/ProfileVlogCard.jsx";
import CreateVlogModal from "./components/CreateVlogModal.jsx";
import EditVlogModal from "./components/EditVlogModal.jsx";
import hashtagIcon from "../../assets/hashtag.svg";
import { getStoredUser, apiRequest } from "./utilities/profileHelper.js";
import "./Profile.css";

export default function ProfilePage({ onNavigate }) {
  const token = localStorage.getItem("token");

  const [user, setUser] = useState(getStoredUser);
  const [vlogs, setVlogs] = useState([]);
  const [tagFilter, setTagFilter] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedVlog, setSelectedVlog] = useState(null);

  useEffect(() => {
    if (!token) {
      onNavigate?.("login");
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoadingProfile(true);
        setProfileError("");

        const { ok, status, data } = await apiRequest("/users/me", { token });

        if (!ok) {
          if (status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            onNavigate?.("login");
            return;
          }
          setProfileError(data.error || "Could not load profile.");
          return;
        }

        setUser(data.user);
        setVlogs(data.vlogs || []);
        localStorage.setItem("user", JSON.stringify(data.user));
      } catch {
        setProfileError("Cannot connect to server.");
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [token, onNavigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onNavigate?.("landing");
  };

  const filteredVlogs = useMemo(() => {
    const normalizedFilter = tagFilter.replace(/^#/, "").trim().toUpperCase();
    if (!normalizedFilter) return vlogs;

    return vlogs.filter(
      (vlog) =>
        Array.isArray(vlog.tags) &&
        vlog.tags.some((t) =>
          String(t).toUpperCase().includes(normalizedFilter),
        ),
    );
  }, [vlogs, tagFilter]);

  return (
    <div className="profile-page">
      <Navbar
        button1="Search"
        button2="Profile"
        button3="Logout"
        activeButton="Profile"
        onLogoClick={() => onNavigate?.("landing")}
        onClick1={() => onNavigate?.("feed")}
        onClick2={() => onNavigate?.("profile")}
        onClick3={handleLogout}
      />

      <div className="profile-container">
        <ProfileHeader
          user={user}
          onEditProfile={() => onNavigate?.("edit-profile")}
        />

        <ProfileToolbar
          tagFilter={tagFilter}
          onTagFilterChange={setTagFilter}
          onOpenCreate={() => setIsCreateOpen(true)}
        />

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
              <ProfileVlogCard
                key={vlog._id}
                vlog={vlog}
                onSelect={setSelectedVlog}
              />
            ))}
          </div>
        )}
      </div>

      {isCreateOpen && (
        <CreateVlogModal
          token={token}
          onClose={() => setIsCreateOpen(false)}
          onVlogCreated={(newVlog) => setVlogs((prev) => [newVlog, ...prev])}
        />
      )}

      {selectedVlog && (
        <EditVlogModal
          key={selectedVlog._id}
          vlog={selectedVlog}
          token={token}
          onClose={() => setSelectedVlog(null)}
          onVlogUpdated={(updatedVlog) => {
            setVlogs((prev) =>
              prev.map((item) =>
                item._id === updatedVlog._id ? updatedVlog : item,
              ),
            );
            setSelectedVlog(updatedVlog);
          }}
          onVlogDeleted={(deletedId) =>
            setVlogs((prev) => prev.filter((item) => item._id !== deletedId))
          }
        />
      )}
      <Footer />
    </div>
  );
}