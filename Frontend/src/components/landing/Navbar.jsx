
import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/api";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout, isAuthenticated } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const displayName = user?.name || "My Profile";

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "YS";

  // Fetch real notifications
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setNotificationsLoading(false);
    }
  };


  // Fetch notifications when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    // Refresh notifications periodically
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);


  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close popup when route changes
  useEffect(() => {
    setShowNotifications(false);
  }, [location.pathname]);

  // Mark one notification as read
  const markAsRead = async (id) => {
    const notification = notifications.find(
      (item) => item._id === id
    );

    if (!notification || notification.isRead) return;

    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.isRead
    );

    try {
      await Promise.all(
        unreadNotifications.map((notification) =>
          api.patch(`/notifications/${notification._id}/read`)
        )
      );

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);

      // Refresh to reflect actual backend state
      fetchNotifications();
    }
  };

  // Format notification time
  const formatNotificationTime = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);
    const now = new Date();

    const diff = now - notificationDate;

    if (diff < 60000) return "Just now";
    if (diff < 3600000)
      return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000)
      return `${Math.floor(diff / 3600000)} hr ago`;

    return notificationDate.toLocaleDateString();
  };

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setNotifications([]);
    navigate("/");
  };

  return (
    <nav className="campfire-navbar">

      {/* BRAND */}
      <button
        className="campfire-navbar-brand"
        onClick={() => navigate("/")}
        aria-label="Go to Campfire home"
      >
        <span className="campfire-navbar-star">✦</span>

        <span className="campfire-navbar-brand-name">
          Campfire
        </span>
      </button>

      {/* CENTER NAVIGATION */}
      <div className="campfire-navbar-center">

        {isAuthenticated && (
          <>
            <button
              className={`campfire-nav-link ${
                isActive("/projects") ? "active" : ""
              }`}
              onClick={() => navigate("/projects")}
            >
              Projects
            </button>

            <button
              className={`campfire-nav-link ${
                isActive("/community") ? "active" : ""
              }`}
              onClick={() => navigate("/community")}
            >
              Community
            </button>

            {/* NOTIFICATIONS */}
            <div
              className="campfire-notification-wrapper"
              ref={notificationRef}
            >
              <button
                className={`campfire-nav-link campfire-notification-button ${
                  showNotifications ? "notification-open" : ""
                }`}
                onClick={() => {
                  const willOpen = !showNotifications;
                  setShowNotifications(willOpen);

                  if (willOpen) {
                    fetchNotifications();
                  }
                }}
                aria-expanded={showNotifications}
              >
                Notifications

                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-popup">

                  {/* POPUP HEADER */}
                  <div className="notification-popup-header">
                    <div>
                      <h3>Notifications</h3>

                      <p>
                        {unreadCount > 0
                          ? `${unreadCount} unread`
                          : "You're all caught up"}
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        className="mark-all-read"
                        onClick={markAllAsRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* NOTIFICATION LIST */}
                  <div className="notification-popup-list">

                    {notificationsLoading ? (
                      <div className="notification-empty">
                        <p>Loading notifications...</p>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="notification-empty">
                        <span className="notification-empty-icon">
                          ✦
                        </span>

                        <p>No notifications yet.</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification._id}
                          className={`notification-item ${
                            notification.isRead ? "read" : "unread"
                          }`}
                          onClick={() =>
                            markAsRead(notification._id)
                          }
                        >
                          <span className="notification-dot">
                            {!notification.isRead && <span />}
                          </span>

                          <div className="notification-item-content">
                            <h4>{notification.title}</h4>

                            <p>{notification.message}</p>

                            <span className="notification-time">
                              {formatNotificationTime(
                                notification.createdAt
                              )}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {/* POPUP FOOTER */}
                  <div className="notification-popup-footer">
                    You're part of the Campfire community ✦
                  </div>

                </div>
              )}
            </div>
          </>
        )}

      </div>

      {/* RIGHT SECTION */}
      <div className="campfire-navbar-right">

        {isAuthenticated ? (
          <>
            {/* PROFILE */}
            <button
              className="campfire-navbar-profile"
              onClick={() => navigate("/profile")}
            >
              <span className="campfire-profile-avatar">
                {initials}
              </span>

              <span className="campfire-profile-name">
                {displayName}
              </span>
            </button>

            {/* LOGOUT */}
            <button
              className="campfire-navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              className="campfire-nav-link"
              onClick={() => navigate("/login")}
            >
              Login
            </button>

            <button
              className="campfire-navbar-register"
              onClick={() => navigate("/register")}
            >
              Sign up
            </button>
          </>
        )}

      </div>

    </nav>
  );
}
