import React, { useContext, useState } from "react";
import { AuthContext } from "./App";
import Navigation from "./Navigation";
import NotificationCenter from "./NotificationCenter";

function Settings() {
  const { user, onLogout } = useContext(AuthContext);
  const [settings, setSettings] = useState({
    notifications: user?.settings?.notifications ?? true,
    emailUpdates: user?.settings?.emailUpdates ?? true,
    twoFactor: user?.settings?.twoFactor ?? false,
    currency: user?.settings?.currency ?? "USD",
  });
  const [passwordData, setPasswordData] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSettingChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const updatedUsers = users.map((u) =>
      u.gmail === user.gmail
        ? { ...u, settings: { ...u.settings, [key]: value } }
        : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.setItem(
      "user",
      JSON.stringify({ ...user, settings: { ...user.settings, [key]: value } })
    );
    setSuccess("Settings updated!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handlePasswordChange = () => {
    setError("");
    if (passwordData.new.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (passwordData.new !== passwordData.confirm) {
      setError("Passwords do not match");
      return;
    }
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const updatedUsers = users.map((u) =>
      u.gmail === user.gmail ? { ...u, password: passwordData.new } : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setSuccess("Password changed successfully!");
    setPasswordData({ current: "", new: "", confirm: "" });
    setTimeout(() => setSuccess(""), 3000);
  };

  return (
    <div className="dashboard">
      <Navigation />
      <header className="top-bar">
        <div>
          <h2>Settings</h2>
          <p className="top-subtitle">Manage your account settings and preferences</p>
        </div>
        <div className="top-right">
          <NotificationCenter />
          <button className="secondary-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="stats-section">
        <div className="stats-card settings-card">
          <h3>Notification Preferences</h3>
          <div className="settings-group">
            <div className="setting-item">
              <div>
                <label>Email Notifications</label>
                <p className="setting-desc">Receive email updates about your account</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.emailUpdates}
                  onChange={(e) => handleSettingChange("emailUpdates", e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div>
                <label>Push Notifications</label>
                <p className="setting-desc">Get notified about transactions and withdrawals</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleSettingChange("notifications", e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div>
                <label>Two-Factor Authentication</label>
                <p className="setting-desc">Add an extra layer of security to your account</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.twoFactor}
                  onChange={(e) => handleSettingChange("twoFactor", e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div className="stats-card settings-card">
          <h3>Currency Preference</h3>
          <div className="settings-group">
            <div className="field">
              <label>Default Currency</label>
              <select
                value={settings.currency}
                onChange={(e) => handleSettingChange("currency", e.target.value)}
                className="currency-select"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="stats-card settings-card">
          <h3>Change Password</h3>
          {success && <div className="success-message">{success}</div>}
          {error && <div className="error">{error}</div>}
          <div className="settings-group">
            <div className="field">
              <label>Current Password</label>
              <input
                type="password"
                value={passwordData.current}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, current: e.target.value })
                }
                placeholder="Enter current password"
              />
            </div>
            <div className="field">
              <label>New Password</label>
              <input
                type="password"
                value={passwordData.new}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, new: e.target.value })
                }
                placeholder="Enter new password"
              />
            </div>
            <div className="field">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={passwordData.confirm}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirm: e.target.value })
                }
                placeholder="Confirm new password"
              />
            </div>
            <button className="primary-btn" onClick={handlePasswordChange}>
              Update Password
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Settings;

