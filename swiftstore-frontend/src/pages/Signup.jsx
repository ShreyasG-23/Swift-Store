import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { showToast } from "../services/toast";
import "../styles/Signup.css";

const Signup = () => {
  const [user, setUser] = useState({ name: "", email: "", password: "", role: "USER" });
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSend = { ...user, role: isAdmin ? "ADMIN" : "USER" };
      await axios.post("http://localhost:8080/api/auth/signup", dataToSend);

      showToast("🎉 Account created successfully! Redirecting to login...", "success");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error || "Signup failed. Try again or use a different email!";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-super-container">
      <div className="signup-ambient-orb orb-1"></div>
      <div className="signup-ambient-orb orb-2"></div>

      <div className="signup-dual-card glass-card">
        {/* Left Side: Form */}
        <div className="signup-form-wrapper">
          <div className="signup-form-header">
            <span className="signup-pretitle">JOIN THE CAMPUS CANTEEN NETWORK</span>
            <h2>Create Your Account</h2>
            <p>Pre-order snacks, meals, and skip the 20-minute break rush.</p>
          </div>

          <form className="signup-main-form" onSubmit={handleSignup}>
            <div className="signup-input-field">
              <label>Full Name</label>
              <div className="input-with-icon">
                <span className="field-icon">👤</span>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Aryan Sharma"
                  value={user.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="signup-input-field">
              <label>Campus Email</label>
              <div className="input-with-icon">
                <span className="field-icon">📧</span>
                <input
                  type="email"
                  name="email"
                  placeholder="e.g. aryan@campus.edu"
                  value={user.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="signup-input-field">
              <label>Password (Minimum 6 characters)</label>
              <div className="input-with-icon">
                <span className="field-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a strong password"
                  value={user.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️" : "🙈"}
                </button>
              </div>
            </div>

            {/* Shopkeeper Admin Toggle */}
            <label className={`role-card-selector ${isAdmin ? "is-admin-active" : ""}`}>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={() => setIsAdmin(!isAdmin)}
              />
              <div className="role-selector-content">
                <div className="role-header-line">
                  <strong>{isAdmin ? "👑 Shopkeeper Store Manager" : "🎓 Regular Campus Student"}</strong>
                  <span className="role-tag">{isAdmin ? "Admin Rights" : "Buyer Access"}</span>
                </div>
                <p>
                  {isAdmin
                    ? "Allows adding inventory, editing catalog prices, and fulfilling customer hostel orders."
                    : "Check this box if you are registering as a campus shopkeeper or inventory admin."}
                </p>
              </div>
            </label>

            <button
              type="submit"
              className="btn-primary-action signup-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account... ⏳" : "Create SwiftStore Account 🚀"}
            </button>
          </form>

          <div className="signup-divider-line">
            <span>Already have an account?</span>
          </div>

          <Link to="/login" className="btn-secondary-action signup-switch-btn">
            Log In to Existing Account →
          </Link>
        </div>

        {/* Right Side: SwiftStore Brand Showcase */}
        <div className="signup-brand-showcase">
          <div className="showcase-glow-circle">
            <img
              src="/swiftstore-logo.png"
              alt="SwiftStore Logo"
              className="signup-hero-logo"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>

          <div className="signup-showcase-text">
            <h3>Zero Queue Canteen Pre-Orders</h3>
            <p>
              Pre-order food before break time, verify payment securely,
              and collect in seconds with your digital QR receipt.
            </p>
          </div>

          <div className="signup-benefit-cards">
            <div className="benefit-card">
              <span className="b-icon">⏰</span>
              <div>
                <strong>Scheduled Break Timings</strong>
                <p>Morning Break (10:50 AM) & Lunch Break (1:00 PM).</p>
              </div>
            </div>

            <div className="benefit-card">
              <span className="b-icon">📱</span>
              <div>
                <strong>Digital QR Receipts</strong>
                <p>Zero payment confusion & instant counter collection.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
