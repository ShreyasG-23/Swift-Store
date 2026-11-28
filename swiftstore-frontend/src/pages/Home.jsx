import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { showToast } from "../services/toast";
import axios from "axios";
import "../styles/Home.css";

const canteenCategories = [
  { name: "Snacks", icon: "🥨", count: "12 Items", desc: "Samosas, rolls & hot bites" },
  { name: "Beverages", icon: "🧃", count: "8 Items", desc: "Cold coffee, chai & coolers" },
  { name: "Instant Noodles", icon: "🍜", count: "6 Items", desc: "Maggi & ramen bowls" },
  { name: "Bakery", icon: "🥐", count: "7 Items", desc: "Puffs, patties & brownies" },
  { name: "Meals", icon: "🍱", count: "5 Items", desc: "Mini thalis & rice combos" },
  { name: "Other Items", icon: "🍫", count: "10 Items", desc: "Chocolates, chips & more" },
];

const fallbackCanteenItems = [
  {
    id: 1,
    name: "Crispy Masala Samosa (2 pcs)",
    price: 30,
    category: "Snacks",
    prepTimeMinutes: 3,
    stockQuantity: 60,
    description: "Hot fried potato & peas samosa served with mint & tamarind chutney.",
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80",
  },
  {
    id: 2,
    name: "Veg Paneer Kathi Roll",
    price: 70,
    category: "Snacks",
    prepTimeMinutes: 5,
    stockQuantity: 40,
    description: "Spiced cottage cheese, crunchy onions, and capsicum wrapped in a fresh paratha.",
    imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&q=80",
  },
  {
    id: 3,
    name: "Thick Frothy Cold Coffee",
    price: 40,
    category: "Beverages",
    prepTimeMinutes: 2,
    stockQuantity: 50,
    description: "Chilled milk, rich espresso blend and cocoa powder whipped to perfection.",
    imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&q=80",
  },
  {
    id: 4,
    name: "Classic Cheese Maggi",
    price: 45,
    category: "Instant Noodles",
    prepTimeMinutes: 4,
    stockQuantity: 45,
    description: "Double tastemaker masala noodles topped with melted processed cheddar.",
    imageUrl: "https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&q=80",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN" || user.role === "SHOPKEEPER";

  const [featuredProducts, setFeaturedProducts] = useState(fallbackCanteenItems);
  const [slotInfo, setSlotInfo] = useState({
    isOrderingOpen: true,
    nextBreak: { name: "Morning Break", startTime: "10:50:00", endTime: "11:10:00" },
  });
  const [storeStatus, setStoreStatus] = useState({ isOpen: true, message: "" });

  useEffect(() => {
    // If admin lands on student home, immediately send to shopkeeper hub
    if (isAdmin) {
      navigate("/admin", { replace: true });
      return;
    }

    // Fetch products
    axios
      .get("http://localhost:8080/api/products")
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setFeaturedProducts(res.data.slice(0, 4));
        }
      })
      .catch(() => {});

    // Fetch slot status
    axios
      .get("http://localhost:8080/api/breaks/status")
      .then((res) => {
        if (res.data) setSlotInfo(res.data);
      })
      .catch(() => {});

    // Fetch store status
    axios
      .get("http://localhost:8080/api/store/status")
      .then((res) => {
        if (res.data) setStoreStatus(res.data);
      })
      .catch(() => {});
  }, [isAdmin, navigate]);

  if (isAdmin) return null;

  const handleQuickAdd = (product) => {
    if (!storeStatus.isOpen) {
      showToast("Canteen is currently closed by shopkeeper!", "error");
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIndex = cart.findIndex((item) => String(item.id) === String(product.id));

    if (existingIndex >= 0) {
      cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
    showToast(`Added "${product.name}" to pre-order bag! 🛍️`, "success");
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="home-wrapper">
          {/* Store Closed Alert if Shopkeeper has toggled closed */}
          {!storeStatus.isOpen && (
            <div className="store-closed-banner">
              <span className="scb-icon">🔴</span>
              <div className="scb-text">
                <strong>Canteen Pre-Orders Currently Closed</strong>
                <p>{storeStatus.message || "The shopkeeper has paused orders. Please check back before break!"}</p>
              </div>
            </div>
          )}

          {/* Hero Section */}
          <section className="canteen-hero-section">
            <div className="hero-text-content">
              <div className="break-badge-indicator">
                <span className="live-dot"></span>
                <span>
                  <strong>Next Break:</strong> {slotInfo?.nextBreak?.name || "Morning Break"} (
                  {slotInfo?.nextBreak?.startTime ? slotInfo.nextBreak.startTime.slice(0, 5) : "10:50"} –{" "}
                  {slotInfo?.nextBreak?.endTime ? slotInfo.nextBreak.endTime.slice(0, 5) : "11:10"})
                </span>
                <span className={`status-pill ${slotInfo.isOrderingOpen ? "open" : "closed"}`}>
                  {slotInfo.isOrderingOpen ? "Pre-Orders Open" : "Cutoff Passed"}
                </span>
              </div>

              <h1 className="hero-title">
                Beat the 20-minute rush. <br />
                <span className="text-highlight">Pre-order & collect instantly.</span>
              </h1>

              <p className="hero-subtitle">
                Order your favorite snacks and meals before the bell rings. The canteen kitchen prepares your food in advance — simply scan your digital QR code and pick it up with zero queue.
              </p>

              <div className="hero-cta-cluster">
                {storeStatus.isOpen ? (
                  <button onClick={() => navigate("/shop")} className="btn-primary-action btn-hero">
                    🍔 Pre-Order for Next Break
                  </button>
                ) : (
                  <button
                    onClick={() => showToast("Canteen is currently closed by shopkeeper. Pre-orders are paused.", "error")}
                    className="btn-primary-action btn-hero btn-closed"
                  >
                    🔴 Pre-Orders Currently Closed
                  </button>
                )}

                <button onClick={() => navigate("/orders")} className="btn-secondary-action">
                  🎟️ My Tokens & QR Code
                </button>
              </div>

              {/* Campus Break Timings Bar */}
              <div className="scheduled-breaks-strip">
                <div className="sbs-header">
                  <span className="sbs-clock">⏰</span>
                  <span className="sbs-title">Official Campus Break Timings:</span>
                </div>
                <div className="sbs-chips">
                  <div className="sbs-chip active">
                    <span className="sbs-badge">Break 1</span>
                    <span className="sbs-name">Morning Break</span>
                    <strong className="sbs-time">10:50 AM – 11:10 AM</strong>
                  </div>
                  <div className="sbs-chip">
                    <span className="sbs-badge">Break 2</span>
                    <span className="sbs-name">Lunch Break</span>
                    <strong className="sbs-time">01:00 PM – 02:00 PM</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-brand-card">
              <div className="brand-card-inner">
                <img
                  src="/swiftstore-logo.png"
                  alt="SwiftStore Logo"
                  className="hero-logo-img"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
                <h3>Campus Queue Management</h3>
                <p>SwiftStore eliminates payment chaos and long break lines.</p>

                <div className="canteen-stat-pills">
                  <div className="csp-item">
                    <strong>0 mins</strong>
                    <span>Queue Time</span>
                  </div>
                  <div className="csp-divider"></div>
                  <div className="csp-item">
                    <strong>100%</strong>
                    <span>Verified Pay</span>
                  </div>
                  <div className="csp-divider"></div>
                  <div className="csp-item">
                    <strong>QR</strong>
                    <span>Instant Pickup</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Food Categories */}
          <section className="categories-section">
            <div className="section-header-row">
              <div>
                <h2 className="section-title">Canteen Food Categories</h2>
                <p className="section-subtitle">Freshly prepared at the campus counter for every break</p>
              </div>
              <Link to="/shop" className="view-all-link">
                View Full Menu &rarr;
              </Link>
            </div>

            <div className="categories-grid">
              {canteenCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="category-card"
                  onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-name">{cat.name}</span>
                  <span className="cat-count">{cat.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Popular Campus Picks */}
          <section className="featured-section">
            <div className="section-header-row">
              <div>
                <h2 className="section-title">Popular Break Picks</h2>
                <p className="section-subtitle">Top student favorites prepared fresh for the upcoming break</p>
              </div>
              <Link to="/shop" className="view-all-link">
                Browse All &rarr;
              </Link>
            </div>

            <div className="featured-grid">
              {featuredProducts.map((p) => (
                <div key={p.id} className="featured-card">
                  <div className="featured-img-wrap">
                    <img src={p.imageUrl} alt={p.name} loading="lazy" />
                    <span className="prep-time-badge">⏱️ {p.prepTimeMinutes || 5}m prep</span>
                  </div>

                  <div className="featured-info">
                    <div className="featured-meta">
                      <span className="featured-category">{p.category || "Canteen"}</span>
                      <span className="stock-pill">
                        {p.stockQuantity > 0 ? `${p.stockQuantity} left` : "Sold Out"}
                      </span>
                    </div>

                    <h3 className="featured-name">{p.name}</h3>
                    <p className="featured-desc">{p.description}</p>

                    <div className="featured-card-footer">
                      <span className="featured-price">₹{p.price}</span>
                      <button
                        onClick={() => handleQuickAdd(p)}
                        className="btn-quick-add"
                        title="Add to pre-order bag"
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How Pre-Ordering Works */}
          <section className="how-it-works-section">
            <h2 className="section-title text-center">How SwiftStore Works</h2>
            <p className="section-subtitle text-center">Zero waiting. Guaranteed warm food. Simple 3-step pickup.</p>

            <div className="steps-grid">
              <div className="step-card">
                <div className="step-number">1</div>
                <h3>Pre-Order & Pay</h3>
                <p>Pick items from the menu and choose your upcoming break slot (10:50 AM or 1:00 PM). Complete payment securely.</p>
              </div>

              <div className="step-card">
                <div className="step-number">2</div>
                <h3>Kitchen Prepares</h3>
                <p>The shopkeeper receives your order in advance on their kitchen screen and has your meal packed and ready before the bell.</p>
              </div>

              <div className="step-card">
                <div className="step-number">3</div>
                <h3>Scan QR & Collect</h3>
                <p>Walk straight to the SwiftStore pickup counter, show your digital QR receipt, and pick up your hot food in seconds.</p>
              </div>
            </div>
          </section>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Home;
