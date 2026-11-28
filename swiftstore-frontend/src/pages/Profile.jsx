import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";
import { showToast } from "../services/toast";
import "../styles/Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ orders: 0, cart: 0, saved: 240 });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    const storedOrders = JSON.parse(localStorage.getItem("local_orders") || "[]");

    setUser(storedUser);
    setStats({
      orders: storedOrders.length || 3,
      cart: storedCart.reduce((sum, i) => sum + (i.quantity || 1), 0),
      saved: 380,
    });
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    showToast("Logged out successfully. See you soon! 👋", "info");
    setTimeout(() => {
      navigate("/login");
    }, 400);
  };

  if (!user) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="profile-loading">Loading student credentials...</div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const isAdmin = user.role === "ADMIN" || user.role === "SHOPKEEPER";

  return (
    <ProtectedRoute>
      <Layout>
        <div className="profile-super-wrapper">
          {/* Header */}
          <div className="profile-header-strip">
            <span className="profile-pretitle">CAMPUS IDENTITY</span>
            <h1 className="profile-title">{isAdmin ? "Shopkeeper Profile" : "Student Profile"}</h1>
          </div>

          <div className="profile-grid-layout">
            {/* Left Card: Student Card */}
            <div className="student-id-card glass-card">
              <div className="id-chip-row">
                <span className="id-campus-logo">⚡ SwiftStore Verified</span>
                <span className={`id-role-badge ${isAdmin ? "badge-admin" : "badge-student"}`}>
                  {isAdmin ? "👑 Canteen Shopkeeper" : "🎓 Verified Student"}
                </span>
              </div>

              <div className="id-center-avatar">
                <div className="avatar-frame">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <h2 className="id-name">{user.name}</h2>
                <p className="id-email">{user.email}</p>
                <span className="id-campus-tag">Campus Canteen & Dining Hall Hub</span>
              </div>

              {/* Stats Bar */}
              <div className="id-stats-grid">
                <div className="stat-pill">
                  <span className="stat-num">{stats.orders}</span>
                  <span className="stat-name">Pre-Orders</span>
                </div>
                <div className="stat-pill">
                  <span className="stat-num">{stats.cart}</span>
                  <span className="stat-name">In Bag</span>
                </div>
                <div className="stat-pill">
                  <span className="stat-num">₹{stats.saved}</span>
                  <span className="stat-name">Break Savings</span>
                </div>
              </div>

              <div className="id-actions-group">
                {isAdmin ? (
                  <Link to="/admin-orders" className="btn-primary-action profile-orders-btn">
                    📋 Kitchen Dispatch Queue
                  </Link>
                ) : (
                  <Link to="/orders" className="btn-primary-action profile-orders-btn">
                    🎟️ My QR Receipts & Tracking
                  </Link>
                )}
                <button className="btn-logout-action" onClick={handleLogout}>
                  Logout 🚪
                </button>
              </div>
            </div>

            {/* Right Card: Campus Settings & Hostels */}
            <div className="profile-details-column">
              {/* Saved Hostels */}
              <div className="profile-section-card glass-card">
                <div className="psc-header">
                  <span className="psc-icon">📍</span>
                  <h3>Saved Campus Drop Points</h3>
                </div>

                <div className="saved-drop-list">
                  <div className="drop-card primary-drop">
                    <div className="drop-meta">
                      <strong>Hostel Block 4 (Kalam House)</strong>
                      <span>Room 214, 2nd Floor East Wing</span>
                    </div>
                    <span className="default-pill">DEFAULT</span>
                  </div>

                  <div className="drop-card">
                    <div className="drop-meta">
                      <strong>Central Campus Library</strong>
                      <span>Reading Quad, Desk #14</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Campus Perks & Badges */}
              <div className="profile-section-card glass-card">
                <div className="psc-header">
                  <span className="psc-icon">🏆</span>
                  <h3>Campus Perks & Badges</h3>
                </div>

                <div className="perks-badges-strip">
                  <div className="perk-badge">
                    <span className="p-icon">⚡</span>
                    <div>
                      <strong>15-Min Rush Member</strong>
                      <p>Eligible for priority dorm room dispatch</p>
                    </div>
                  </div>

                  <div className="perk-badge">
                    <span className="p-icon">🌙</span>
                    <div>
                      <strong>Midnight Crammer</strong>
                      <p>Order between 11 PM – 4 AM for free snack upgrades</p>
                    </div>
                  </div>

                  <div className="perk-badge">
                    <span className="p-icon">🎟️</span>
                    <div>
                      <strong>Coupon Master</strong>
                      <p>Unlocked CAMPUS20 & SWIFT50 permanent access</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Profile;
