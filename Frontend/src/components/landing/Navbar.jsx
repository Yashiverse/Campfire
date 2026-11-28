
import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const demoNotifications = [
  {
    id: 1,
    title: "Welcome to Campfire!",
    message: "Find people who share your ideas and start building.",
    time: "Just now",
    read: false,
  },
  {
    id: 2,
    title: "Explore the community",
    message: "Discover projects and connect with creators.",
    time: "Earlier",
    read: false,
  },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout, isAuthenticated } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(demoNotifications);

  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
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

  // Close notification popup when clicking outside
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

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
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
                onClick={() =>
                  setShowNotifications((prev) => !prev)
                }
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
                    {notifications.length === 0 ? (
                      <div className="notification-empty">
                        <span className="notification-empty-icon">
                          ✦
                        </span>

                        <p>No notifications yet.</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          className={`notification-item ${
                            notification.read ? "read" : "unread"
                          }`}
                          onClick={() =>
                            markAsRead(notification.id)
                          }
                        >
                          <span className="notification-dot">
                            {!notification.read && <span />}
                          </span>

                          <div className="notification-item-content">
                            <h4>{notification.title}</h4>

                            <p>{notification.message}</p>

                            <span className="notification-time">
                              {notification.time}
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
