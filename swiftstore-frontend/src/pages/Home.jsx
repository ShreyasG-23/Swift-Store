import React from "react";
import "../styles/Home.css";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

const Home = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="home-container">
          
          <div className="home-left">
            <h1 className="brand">SwiftStore.</h1>
            <div className="welcome-message">
              <h2>
                Welcome, {user?.name}!{" "}
                {user?.role === "ADMIN" && <span style={{ color: "gold" }}>👑 (Shopkeeper)</span>}
              </h2>

              <p>Your digital store for smart campus shopping.</p>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          <div className="home-right">
            <div className="home-right">
                <img
                src="/swiftstore-logo.png"
                alt="SwiftStore Logo"
                className="swiftstore-logo"
                />
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
    
  );
};

export default Home;
