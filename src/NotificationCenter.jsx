import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "./App";

function NotificationCenter() {
  const { user, notifications, markNotificationRead } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);

  const userNotifications = notifications.filter(
    (n) => n.userEmail === user?.gmail && !n.read
  );

  const allUserNotifications = notifications.filter((n) => n.userEmail === user?.gmail);

  return (
    <div className="notification-center">
      <button
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        data-count={userNotifications.length}
      >
        🔔
        {userNotifications.length > 0 && (
          <span className="notification-badge">{userNotifications.length}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="notification-overlay" onClick={() => setIsOpen(false)} />
          <div className="notification-dropdown">
            <div className="notification-header">
              <h4>Notifications</h4>
              <button onClick={() => setIsOpen(false)}>✕</button>
            </div>
            <div className="notification-list">
              {allUserNotifications.length === 0 ? (
                <div className="notification-empty">No notifications</div>
              ) : (
                allUserNotifications.slice(0, 10).map((notif) => (
                  <div
                    key={notif.id}
                    className={`notification-item ${notif.read ? "read" : ""}`}
                    onClick={() => {
                      markNotificationRead(notif.id);
                    }}
                  >
                    <div className="notification-icon">{notif.icon}</div>
                    <div className="notification-content">
                      <div className="notification-title">{notif.title}</div>
                      <div className="notification-message">{notif.message}</div>
                      <div className="notification-time">
                        {new Date(notif.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default NotificationCenter;

