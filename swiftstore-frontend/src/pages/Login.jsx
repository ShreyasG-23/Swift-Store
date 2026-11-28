import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { showToast } from "../services/toast";
import "../styles/Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      showToast(`Welcome back, ${user.name || "Student"}! 👋`, "success");

      setTimeout(() => {
        if (user.role === "ADMIN" || user.role === "SHOPKEEPER") {
          navigate("/admin");
        } else {
          navigate("/home");
        }
      }, 500);
    } catch (error) {
      console.error("Login failed:", error);
      const msg = error.response?.data?.error || "Invalid credentials. Please verify your email and password.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  // Demo auto-fill helpers for hassle-free testing
  const fillDemo = (role) => {
    if (role === "admin") {
      setEmail("admin@swiftstore.com");
      setPassword("admin123");
      showToast("Shopkeeper credentials filled! Click Log In.", "info");
    } else {
      setEmail("student@swiftstore.com");
      setPassword("student123");
      showToast("Student credentials filled! Click Log In.", "info");
    }
  };

  return (
    <div className="auth-super-container">
      <div className="auth-dual-card glass-card">
        {/* Left Branding Showcase */}
        <div className="auth-brand-showcase">
          <div className="showcase-glow-circle">
            <img
              src="/swiftstore-logo.png"
              alt="SwiftStore Logo"
              className="auth-hero-logo"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>

          <div className="showcase-headings">
            <span className="showcase-badge">⚡ SMART CANTEEN QUEUE SYSTEM</span>
            <h2>SwiftStore</h2>
            <p>
              Beat the 20-minute break rush. Pre-order snacks and meals in advance,
              skip payment confusion, and collect hot food in seconds with your digital QR receipt.
            </p>
          </div>

          <div className="showcase-feature-pills">
            <div className="feat-pill">
              <span>⏰ Break Slots: 10:50 AM & 1:00 PM</span>
            </div>
            <div className="feat-pill">
              <span>🍳 Fresh Kitchen Preparation</span>
            </div>
            <div className="feat-pill">
              <span>📱 Express QR Pickup at Counter</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="auth-form-wrapper">
          <div className="auth-form-header">
            <h3>Welcome Back 👋</h3>
            <p>Enter your student or shopkeeper credentials to continue</p>
          </div>

          {/* Quick Demo Fillers */}
          <div className="demo-fill-strip">
            <span className="demo-label">⚡ Quick Demo Login:</span>
            <div className="demo-btn-group">
              <button
                type="button"
                className="btn-demo-pill"
                onClick={() => fillDemo("student")}
              >
                🎓 Student
              </button>
              <button
                type="button"
                className="btn-demo-pill admin"
                onClick={() => fillDemo("admin")}
              >
                👑 Shopkeeper
              </button>
            </div>
          </div>

          <form className="auth-main-form" onSubmit={handleLogin}>
            <div className="auth-input-field">
              <label>Campus Email</label>
              <div className="input-with-icon">
                <span className="field-icon">📧</span>
                <input
                  type="email"
                  placeholder="student@campus.edu or email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-input-field">
              <label>Password</label>
              <div className="input-with-icon">
                <span className="field-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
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

            <div className="auth-options-row">
              <label className="remember-checkbox">
                <input type="checkbox" defaultChecked />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-link">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="btn-primary-action auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Authenticating... ⏳" : "Log In to SwiftStore 🚀"}
            </button>
          </form>

          <div className="auth-divider-line">
            <span>Don't have an account yet?</span>
          </div>

          <Link to="/signup" className="btn-secondary-action auth-switch-btn">
            Create Student / Shopkeeper Account →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
