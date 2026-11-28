import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Navbar.css";
import { showToast } from "../services/toast";

const Navbar = () => {
  const [cartCount, setCartCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storeStatus, setStoreStatus] = useState({ isOpen: true, message: "" });
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");
  const isAdmin = user?.role === "ADMIN" || user?.role === "SHOPKEEPER";
  const isStudent = !isAdmin;

  const updateCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(totalItems);
    } catch {
      setCartCount(0);
    }
  };

  const fetchStoreStatus = () => {
    axios
      .get("http://localhost:8080/api/store/status")
      .then((res) => {
        if (res.data) setStoreStatus(res.data);
      })
      .catch(() => {
        setStoreStatus({ isOpen: true, message: "Canteen is OPEN" });
      });
  };

  useEffect(() => {
    updateCartCount();
    fetchStoreStatus();

    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("storage", updateCartCount);
    const interval = setInterval(fetchStoreStatus, 10000);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
      clearInterval(interval);
    };
  }, []);

  const handleToggleStore = async () => {
    if (!isAdmin) return;
    try {
      const res = await axios.put("http://localhost:8080/api/store/toggle", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStoreStatus(res.data);
      showToast(
        res.data.isOpen
          ? "🟢 Canteen Store is now OPEN for student pre-orders!"
          : "🔴 Canteen Store is now CLOSED. Students are notified.",
        res.data.isOpen ? "success" : "info"
      );
    } catch {
      showToast("Failed to toggle store status", "error");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    showToast("Logged out successfully 👋", "info");
    setTimeout(() => {
      navigate("/login");
    }, 300);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar-wrapper">
      {/* Top Campus Break Bar */}
      <div className="campus-break-ticker">
        <div className="cbt-content">
          <span className="cbt-bell">🔔</span>
          <span className="cbt-text">
            <strong>Campus Breaks:</strong> Morning Break (10:50 – 11:10 AM) &bull; Lunch Break (1:00 – 2:00 PM)
          </span>

          <div className="cbt-right-tags">
            {isAdmin ? (
              <button
                onClick={handleToggleStore}
                className={`cbt-admin-toggle ${storeStatus.isOpen ? "open" : "closed"}`}
                title="Click to toggle store open/close for all students"
              >
                {storeStatus.isOpen ? "🟢 Store: OPEN (Click to Close)" : "🔴 Store: CLOSED (Click to Open)"}
              </button>
            ) : (
              <span className={`cbt-status-tag ${storeStatus.isOpen ? "open" : "closed"}`}>
                {storeStatus.isOpen ? "🟢 Pre-Orders Open" : "🔴 Store Paused / Closed"}
              </span>
            )}
          </div>
        </div>
      </div>

      <nav className="navbar-container">
        {/* Brand: routes to /admin for shopkeeper, /home for student */}
        <Link to={isAdmin ? "/admin" : "/home"} className="navbar-brand">
          <img
            src="/swiftstore-logo.png"
            alt="SwiftStore Logo"
            className="navbar-logo-img"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
          <div className="brand-text-col">
            <span className="brand-name">SwiftStore</span>
            <span className="brand-badge">{isAdmin ? "Shopkeeper Portal" : "Smart Canteen"}</span>
          </div>
        </Link>

        {/* Mobile Toggle Button */}
        <button
          className={`mobile-menu-btn ${mobileMenuOpen ? "open" : ""}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation Links */}
        <div className={`nav-links-wrapper ${mobileMenuOpen ? "active" : ""}`}>
          <div className="nav-main-links">
            {/* Student-Only Nav Links */}
            {isStudent && (
              <>
                <Link
                  to="/home"
                  className={`nav-link-item ${isActive("/home") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </Link>

                <Link
                  to="/shop"
                  className={`nav-link-item ${isActive("/shop") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Food Menu
                </Link>

                <Link
                  to="/cart"
                  className={`nav-link-item cart-nav-link ${isActive("/cart") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Pre-Order Bag</span>
                  {cartCount > 0 && (
                    <span className="cart-badge-counter">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/orders"
                  className={`nav-link-item ${isActive("/orders") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My QR Receipts
                </Link>
              </>
            )}

            {/* Shopkeeper-Only Nav Links (NO food ordering links here!) */}
            {isAdmin && (
              <>
                <Link
                  to="/admin?tab=orders"
                  className={`nav-link-item ${
                    isActive("/admin-orders") ||
                    (isActive("/admin") && !location.search.includes("menu") && !location.search.includes("qr-verify"))
                      ? "active"
                      : ""
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  📋 Orders & Kitchen Dispatch
                </Link>

                <Link
                  to="/admin?tab=menu"
                  className={`nav-link-item ${location.search.includes("menu") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  📦 Menu & Stock Manager
                </Link>

                <Link
                  to="/admin?tab=qr-verify"
                  className={`nav-link-item ${location.search.includes("qr-verify") ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  🔍 Counter QR Scanner
                </Link>
              </>
            )}
          </div>

          {/* Right Action Cluster */}
          <div className="nav-right-actions">
            {user && (
              <Link
                to="/profile"
                className={`user-profile-pill ${isActive("/profile") ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="user-avatar-circle">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="user-pill-name">{user.name?.split(" ")[0] || "Profile"}</span>
                {isAdmin && <span className="shopkeeper-pill-badge">Shopkeeper</span>}
              </Link>
            )}

            <button onClick={handleLogout} className="nav-logout-btn">
              Logout
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
