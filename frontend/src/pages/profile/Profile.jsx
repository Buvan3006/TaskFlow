import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.fullName || "U")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage and view your account information.</p>
        </div>
      </div>

      <section className="profile-card">
        <div className="profile-banner" />

        <div className="profile-main">
          <div className="profile-avatar">{initials}</div>

          <div className="profile-user-info">
            <h2>{user?.fullName || "TaskFlow User"}</h2>
            <p>{user?.email || "Email not available"}</p>
            <span className="profile-status">
              <span /> Active Account
            </span>
          </div>
        </div>

        <div className="profile-details">
          <h3>Account Information</h3>

          <div className="profile-detail-grid">
            <div className="profile-detail">
              <span>Full Name</span>
              <strong>{user?.fullName || "Not available"}</strong>
            </div>

            <div className="profile-detail">
              <span>Email Address</span>
              <strong>{user?.email || "Not available"}</strong>
            </div>

            <div className="profile-detail">
              <span>Account Role</span>
              <strong>{user?.role || "User"}</strong>
            </div>

            <div className="profile-detail">
              <span>Account Status</span>
              <strong className="profile-active">Authenticated</strong>
            </div>
          </div>
        </div>

        <div className="profile-footer">
          <div>
            <h3>Sign out</h3>
            <p>Sign out of your TaskFlow account on this device.</p>
          </div>

          <button className="profile-logout-btn" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </section>

      <p className="profile-note">
        Profile information is currently read-only. Profile editing will be
        available after adding the backend profile update API.
      </p>
    </div>
  );
}

export default Profile;