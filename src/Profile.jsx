import React, { useContext, useState } from "react";
import { AuthContext } from "./App";
import Navigation from "./Navigation";
import NotificationCenter from "./NotificationCenter";

function Profile() {
  const { user, onLogout } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    gmail: user?.gmail || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const updatedUsers = users.map((u) =>
      u.gmail === user.gmail ? { ...u, ...formData } : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.setItem("user", JSON.stringify({ ...user, ...formData }));
    setSuccess("Profile updated successfully!");
    setIsEditing(false);
    setTimeout(() => setSuccess(""), 3000);
    window.location.reload();
  };

  return (
    <div className="dashboard">
      <Navigation />
      <header className="top-bar">
        <div>
          <h2>My Profile</h2>
          <p className="top-subtitle">Manage your account information</p>
        </div>
        <div className="top-right">
          <NotificationCenter />
          <button className="secondary-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="stats-section">
        <div className="stats-card profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || user?.gmail?.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <h3>{user?.name || "User"}</h3>
              <p>{user?.gmail}</p>
            </div>
            {!isEditing && (
              <button className="primary-btn" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            )}
          </div>

          {success && <div className="success-message">{success}</div>}

          <div className="profile-form">
            <div className="field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                name="gmail"
                value={formData.gmail}
                disabled
                className="disabled-input"
              />
            </div>
            <div className="field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 234 567 8900"
                disabled={!isEditing}
              />
            </div>
            <div className="field">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address"
                disabled={!isEditing}
                rows="3"
              />
            </div>

            {isEditing && (
              <div className="profile-actions">
                <button className="primary-btn" onClick={handleSave}>
                  Save Changes
                </button>
                <button
                  className="secondary-btn"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: user?.name || "",
                      gmail: user?.gmail || "",
                      phone: user?.phone || "",
                      address: user?.address || "",
                    });
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Profile;

