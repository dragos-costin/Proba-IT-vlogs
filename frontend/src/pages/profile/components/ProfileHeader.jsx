import cameraIcon from "../../../assets/camera.svg";

export default function ProfileHeader({ user, onEditProfile }) {
  return (
    <>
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
              onClick={onEditProfile}
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="profile-divider"></div>
    </>
  );
}
