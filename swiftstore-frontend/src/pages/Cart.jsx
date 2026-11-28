import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";
import { showToast } from "../services/toast";
import "../styles/Cart.css";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    return JSON.parse(localStorage.getItem("appliedCoupon") || "null");
  });

  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(saved);
  }, []);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const updateQuantity = (id, delta) => {
    const updated = cart
      .map((c) => {
        if (String(c.id) === String(id)) {
          const newQty = (c.quantity || 1) + delta;
          return newQty > 0 ? { ...c, quantity: newQty } : null;
        }
        return c;
      })
      .filter(Boolean);

    saveCart(updated);
  };

  const removeItem = (id, name) => {
    const updated = cart.filter((c) => String(c.id) !== String(id));
    saveCart(updated);
    showToast(`Removed "${name}" from bag`, "info");
  };

  const clearCart = () => {
    if (window.confirm("Empty your pre-order bag?")) {
      saveCart([]);
      setAppliedCoupon(null);
      localStorage.removeItem("appliedCoupon");
      showToast("Pre-order bag cleared", "info");
    }
  };

  const applyCouponCode = (codeToApply) => {
    const code = (codeToApply || couponCode).trim().toUpperCase();

    if (code === "CAMPUS20") {
      const coupon = { code: "CAMPUS20", discountPercent: 20, description: "20% Campus Canteen Discount" };
      setAppliedCoupon(coupon);
      localStorage.setItem("appliedCoupon", JSON.stringify(coupon));
      showToast("CAMPUS20 applied! 20% discount added.", "success");
      setCouponCode("");
    } else if (code === "SWIFT10") {
      const coupon = { code: "SWIFT10", discountPercent: 10, description: "10% Break Saver" };
      setAppliedCoupon(coupon);
      localStorage.setItem("appliedCoupon", JSON.stringify(coupon));
      showToast("SWIFT10 applied! 10% deducted.", "success");
      setCouponCode("");
    } else {
      showToast("Invalid coupon code.", "error");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem("appliedCoupon");
    showToast("Coupon removed", "info");
  };

  const subtotal = cart.reduce((s, i) => s + (Number(i.price) || 0) * (i.quantity || 1), 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      discountAmount = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.flatDiscount) {
      discountAmount = Math.min(subtotal, appliedCoupon.flatDiscount);
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="cart-page-wrapper">
          {/* Header */}
          <div className="cart-header">
            <div>
              <span className="cart-pretitle">CAMPUS PRE-ORDER BAG</span>
              <h1 className="cart-title">Your Food Pre-Order</h1>
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} className="btn-clear-cart">
                Clear Bag
              </button>
            )}
          </div>

          {/* Break Preparation Alert Banner */}
          <div className="canteen-prep-alert">
            <span className="alert-icon">⚡</span>
            <span>
              <strong>Skip the Queue:</strong> Your food will be freshly packed and ready at the canteen counter for your selected break slot.
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty-card">
              <span className="empty-cart-icon">🍱</span>
              <h2>Your pre-order bag is empty</h2>
              <p>Pick your snacks or drinks now so the canteen kitchen can prepare them before the bell.</p>
              <Link to="/shop" className="btn-primary-action btn-browse-menu">
                Browse Canteen Menu
              </Link>
            </div>
          ) : (
            <div className="cart-content-grid">
              {/* Items List */}
              <div className="cart-items-col">
                <div className="cart-items-card">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item-row">
                      <div className="item-thumb">
                        <img
                          src={item.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80"}
                          alt={item.name}
                        />
                      </div>

                      <div className="item-meta">
                        <span className="item-cat">{item.category || "Canteen"}</span>
                        <h4 className="item-name">{item.name}</h4>
                        <span className="item-unit-price">₹{item.price} each</span>
                      </div>

                      <div className="item-stepper">
                        <button onClick={() => updateQuantity(item.id, -1)} aria-label="Decrease quantity">
                          -
                        </button>
                        <span>{item.quantity || 1}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} aria-label="Increase quantity">
                          +
                        </button>
                      </div>

                      <div className="item-subtotal">
                        ₹{(Number(item.price) || 0) * (item.quantity || 1)}
                      </div>

                      <button
                        onClick={() => removeItem(item.id, item.name)}
                        className="btn-remove-item"
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary & Checkout */}
              <div className="cart-summary-col">
                <div className="summary-card">
                  <h3 className="summary-title">Order Summary</h3>

                  {/* Promo Input */}
                  <div className="promo-input-wrap">
                    <input
                      type="text"
                      placeholder="Coupon (e.g. CAMPUS20)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button onClick={() => applyCouponCode()} className="btn-apply-coupon">
                      Apply
                    </button>
                  </div>

                  {appliedCoupon && (
                    <div className="applied-coupon-tag">
                      <span>🎉 {appliedCoupon.description}</span>
                      <button onClick={removeCoupon}>✕</button>
                    </div>
                  )}

                  <div className="summary-breakdown">
                    <div className="summary-row">
                      <span>Items Total ({cart.reduce((s, i) => s + (i.quantity || 1), 0)} items)</span>
                      <span>₹{subtotal}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="summary-row discount">
                        <span>Discount</span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}

                    <div className="summary-row">
                      <span>Packaging & Counter Pickup</span>
                      <span className="free-tag">FREE</span>
                    </div>

                    <div className="summary-divider"></div>

                    <div className="summary-row total">
                      <span>Total to Pay</span>
                      <span>₹{finalTotal}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate("/checkout")}
                    className="btn-primary-action btn-proceed-checkout"
                  >
                    Select Break Slot & Pay &rarr;
                  </button>

                  <div className="summary-footer-note">
                    🔒 Secure server-verified payment & instant digital receipt
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Cart;
