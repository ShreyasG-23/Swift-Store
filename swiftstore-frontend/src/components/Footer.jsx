import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Footer.css";
import { showToast } from "../services/toast";

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    showToast("Subscribed to campus drop alerts! ✨", "success");
    setEmail("");
  };

  return (
    <footer className="footer-section">
      <div className="footer-container">
        {/* Brand Column */}
        <div className="footer-col brand-col">
          <div className="footer-brand">
            <img
              src="/swiftstore-logo.png"
              alt="SwiftStore Logo"
              className="footer-logo-img"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <span className="footer-title">SwiftStore</span>
          </div>
          <p className="footer-desc">
            Smart Canteen Pre-Order & Queue Management System. Pre-order fresh snacks & meals, skip lines, and collect with digital QR receipts.
          </p>
          <div className="footer-badge-strip">
            <span className="footer-pill">⏰ 10:50 AM & 1:00 PM Breaks</span>
            <span className="footer-pill">📱 QR Counter Pickup</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-col">
          <h4 className="footer-heading">Canteen Menu</h4>
          <ul className="footer-links-list">
            <li><Link to="/shop?category=Snacks">Hot Snacks & Rolls</Link></li>
            <li><Link to="/shop?category=Beverages">Cold Coffee & Chai</Link></li>
            <li><Link to="/shop?category=Instant%20Noodles">Cheese Maggi & Noodles</Link></li>
            <li><Link to="/shop?category=Meals">Mini Meals & Combos</Link></li>
          </ul>
        </div>

        {/* Campus Support */}
        <div className="footer-col">
          <h4 className="footer-heading">Pre-Order Hub</h4>
          <ul className="footer-links-list">
            <li><Link to="/orders">My QR Receipts & Tracking</Link></li>
            <li><Link to="/cart">Pre-Order Bag</Link></li>
            <li><Link to="/profile">Campus Profile</Link></li>
            <li><Link to="/shop">View Full Menu</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="footer-col newsletter-col">
          <h4 className="footer-heading">Campus Drop Alerts</h4>
          <p className="footer-newsletter-text">
            Get notified of flash deals and midnight care packages.
          </p>
          <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Your student email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="footer-subscribe-btn">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-bottom-container">
          <p className="copyright-text">
            &copy; {new Date().getFullYear()} SwiftStore. Built for campus life.
          </p>
          <div className="footer-legal-links">
            <a href="#privacy">Privacy</a>
            <span>•</span>
            <a href="#terms">Terms</a>
            <span>•</span>
            <a href="#hostels">Hostel Zones</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
