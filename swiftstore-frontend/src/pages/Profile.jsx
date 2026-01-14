import React, { useEffect, useState } from "react";
import "../styles/Profile.css";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ orders: 0, cart: 0, spent: 0 });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setUser(storedUser);
    setStats({
      orders: 3, 
      cart: storedCart.length,
      spent: 3560, 
    });
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  if (!user)
    return (
      <div className="profile-container">
        <p>Loading profile...</p>
      </div>
    );

  return (
    <ProtectedRoute>
        <Layout>
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3177/3177440.png"
            alt="User avatar"
            className="profile-avatar"
          />
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>

        <div className="profile-stats">
          <div className="stat-box">
            <h3>{stats.orders}</h3>
            <p>Orders</p>
          </div>
          <div className="stat-box">
            <h3>{stats.cart}</h3>
            <p>Items in Cart</p>
          </div>
          <div className="stat-box">
            <h3>₹{stats.spent}</h3>
            <p>Total Spent</p>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
    </Layout>
    </ProtectedRoute>
  );
};

export default Profile;
