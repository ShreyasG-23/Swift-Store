import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";
import QRCode from "../components/QRCode";
import { showToast } from "../services/toast";
import "../styles/Orders.css";

const statusSteps = [
  { key: "ORDER_PLACED", label: "1. Order Placed", icon: "📝" },
  { key: "PAYMENT_CONFIRMED", label: "2. Payment Verified", icon: "💳" },
  { key: "PREPARING", label: "3. Preparing in Kitchen", icon: "🍳" },
  { key: "READY_FOR_PICKUP", label: "4. Ready for Pickup", icon: "🍱" },
  { key: "COLLECTED", label: "5. Collected", icon: "✅" },
];

const getStatusStepIndex = (status) => {
  const norm = (status || "").toUpperCase();
  switch (norm) {
    case "ORDER_PLACED":
      return 0;
    case "PAYMENT_CONFIRMED":
      return 1;
    case "PREPARING":
      return 2;
    case "READY_FOR_PICKUP":
    case "READY":
      return 3;
    case "COLLECTED":
    case "DELIVERED":
      return 4;
    default:
      return 1;
  }
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all"); // 'all', 'active', 'collected'
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const token = localStorage.getItem("token");

  const fetchOrders = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      let fetchedOrders = [];
      if (token) {
        const res = await axios.get("http://localhost:8080/api/orders/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchedOrders = Array.isArray(res.data) ? res.data : [];
      }

      const localOrders = JSON.parse(localStorage.getItem("local_orders") || "[]");
      const combined = [...fetchedOrders, ...localOrders];

      // Deduplicate by ID
      const unique = Array.from(new Map(combined.map((o) => [o.id, o])).values());
      unique.sort((a, b) => new Date(b.orderDate || Date.now()) - new Date(a.orderDate || Date.now()));

      setOrders(unique);
    } catch (err) {
      console.warn("Backend orders fetch error, using local fallback:", err);
      const localOrders = JSON.parse(localStorage.getItem("local_orders") || "[]");
      setOrders(localOrders);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Initial fetch and automatic real-time polling every 8s
  useEffect(() => {
    fetchOrders(true);
    const interval = setInterval(() => fetchOrders(false), 8000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const filteredOrders = orders.filter((o) => {
    const isCollected = o.status?.toUpperCase() === "COLLECTED" || o.status?.toUpperCase() === "DELIVERED";
    if (filter === "active") return !isCollected;
    if (filter === "collected") return isCollected;
    return true;
  });

  const handleReorder = (order) => {
    const items = order.orderItems || order.items || [];
    if (items.length === 0) return;

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    items.forEach((item) => {
      const idx = cart.findIndex((c) => c.name === (item.productName || item.name));
      if (idx >= 0) {
        cart[idx].quantity = (cart[idx].quantity || 1) + (item.quantity || item.qty || 1);
      } else {
        cart.push({
          id: item.product?.id || item.id || Date.now(),
          name: item.productName || item.name,
          price: item.unitPrice || item.price,
          quantity: item.quantity || item.qty || 1,
        });
      }
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
    showToast(`Items from order ${order.tokenNumber || `#${order.id}`} added to bag!`, "success");
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="orders-page-wrapper">
          {/* Header */}
          <div className="orders-header">
            <div>
              <span className="orders-pretitle">CAMPUS DIGITAL TOKENS</span>
              <h1 className="orders-title">My Orders & QR Receipts</h1>
            </div>
            <div className="counter-help-pill">
              <span>📱 Show QR Code at SwiftStore counter during break</span>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="orders-filter-row">
            <button
              className={`filter-pill ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All Orders ({orders.length})
            </button>
            <button
              className={`filter-pill ${filter === "active" ? "active" : ""}`}
              onClick={() => setFilter("active")}
            >
              Active Queue ({orders.filter((o) => o.status !== "COLLECTED").length})
            </button>
            <button
              className={`filter-pill ${filter === "collected" ? "active" : ""}`}
              onClick={() => setFilter("collected")}
            >
              Collected ({orders.filter((o) => o.status === "COLLECTED").length})
            </button>
          </div>

          {loading ? (
            <div className="orders-loading-card">
              <div className="orders-spinner"></div>
              <p>Syncing live campus orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="orders-empty-card">
              <span className="empty-icon">🎟️</span>
              <h2>No pre-orders found</h2>
              <p>Pre-order your snacks before the upcoming break to skip the canteen rush.</p>
              <Link to="/shop" className="btn-primary-action">
                Browse Canteen Menu
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order) => {
                const currentStepIdx = getStatusStepIndex(order.status);
                const isReady = currentStepIdx === 3;
                const isCollected = currentStepIdx === 4;
                const items = order.orderItems || order.items || [];
                const qrValue = order.qrSecretToken || `SWIFTSTORE:ORDER:${order.id}:${order.tokenNumber}`;

                return (
                  <div key={order.id} className={`order-card ${isReady ? "ready-pulse" : ""}`}>
                    {/* Top Order Card Bar */}
                    <div className="order-card-header">
                      <div className="token-cluster">
                        <span className="token-number">{order.tokenNumber || `#TK-${order.id}`}</span>
                        <div className="order-meta-info">
                          <span className="order-date-text">
                            {new Date(order.orderDate || Date.now()).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })} &bull; {new Date(order.orderDate || Date.now()).toLocaleDateString()}
                          </span>
                          <span className="order-slot-tag">
                            ⏰ {order.breakSchedule?.name || "Morning Break (10:50 AM)"}
                          </span>
                        </div>
                      </div>

                      <div className="order-header-right">
                        <span className={`payment-pill ${order.paymentStatus === "PAID" ? "paid" : "pending"}`}>
                          {order.paymentStatus === "PAID" ? "✓ Paid Online" : "Payment Pending"}
                        </span>
                        <span className={`order-status-pill ${order.status?.toLowerCase()}`}>
                          {order.status === "READY_FOR_PICKUP"
                            ? "🎉 Ready at Counter"
                            : order.status === "PREPARING"
                            ? "🍳 Preparing in Kitchen"
                            : order.status === "COLLECTED"
                            ? "✓ Collected"
                            : "Order Placed"}
                        </span>
                      </div>
                    </div>

                    {/* 5-Stage Live Timeline Tracker */}
                    <div className="order-timeline-tracker">
                      {statusSteps.map((step, idx) => {
                        const isCompleted = idx <= currentStepIdx;
                        const isCurrent = idx === currentStepIdx;
                        return (
                          <div
                            key={step.key}
                            className={`timeline-step ${isCompleted ? "completed" : ""} ${
                              isCurrent ? "current" : ""
                            }`}
                          >
                            <div className="step-node">
                              {isCompleted ? "✓" : idx + 1}
                            </div>
                            <span className="step-label">{step.label}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Order Body: Items & QR Code */}
                    <div className="order-card-body">
                      {/* Left: Items list */}
                      <div className="order-items-col">
                        <h4 className="body-heading">Pre-Ordered Items</h4>
                        <div className="order-items-list">
                          {items.length === 0 ? (
                            <span className="no-items-text">Items details stored on receipt</span>
                          ) : (
                            items.map((it, i) => (
                              <div key={i} className="order-item-line">
                                <span className="item-qty-tag">{it.quantity || it.qty || 1}x</span>
                                <span className="item-title">{it.productName || it.name}</span>
                                <span className="item-cost">₹{it.subtotal || it.unitPrice || it.price}</span>
                              </div>
                            ))
                          )}
                        </div>

                        {order.notes && (
                          <div className="order-notes-box">
                            <strong>Kitchen Note:</strong> {order.notes}
                          </div>
                        )}

                        <div className="order-total-bar">
                          <span>Total Paid:</span>
                          <strong className="total-val">₹{order.totalAmount}</strong>
                        </div>
                      </div>

                      {/* Right: Digital QR Receipt Card */}
                      <div className="order-qr-col">
                        <div className="qr-receipt-box">
                          <QRCode value={qrValue} size={130} />
                          <div className="qr-text-meta">
                            <span className="qr-token-label">Scan for Pickup</span>
                            <span className="qr-token-id">{order.tokenNumber || `#TK-${order.id}`}</span>
                          </div>
                          <button
                            onClick={() => setSelectedReceipt(order)}
                            className="btn-expand-receipt"
                          >
                            🔍 Open Digital Receipt
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="order-card-footer">
                      {isReady && (
                        <div className="ready-banner">
                          🔔 Your food is packed & waiting at the counter! Show your QR code now.
                        </div>
                      )}
                      {isCollected && (
                        <div className="collected-banner">
                          ✨ Handed over on{" "}
                          {new Date(order.collectedAt || order.orderDate).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      )}

                      <div className="footer-action-btns">
                        <button onClick={() => handleReorder(order)} className="btn-reorder">
                          🔁 Re-Order Items
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Fullscreen Digital Receipt Modal */}
          {selectedReceipt && (
            <div className="modal-overlay" onClick={() => setSelectedReceipt(null)}>
              <div className="digital-receipt-modal" onClick={(e) => e.stopPropagation()}>
                <button className="receipt-close-btn" onClick={() => setSelectedReceipt(null)}>
                  ✕
                </button>

                <div className="receipt-header">
                  <div className="receipt-brand">
                    <img src="/swiftstore-logo.png" alt="SwiftStore" />
                    <div>
                      <h3>SwiftStore Digital Receipt</h3>
                      <span>Campus Canteen Express Pre-Order</span>
                    </div>
                  </div>
                  <div className="receipt-token-badge">
                    {selectedReceipt.tokenNumber || `#TK-${selectedReceipt.id}`}
                  </div>
                </div>

                <div className="receipt-qr-center">
                  <QRCode
                    value={selectedReceipt.qrSecretToken || `SWIFTSTORE:${selectedReceipt.id}`}
                    size={180}
                  />
                  <p className="qr-instruction">
                    Show this QR code to the canteen shopkeeper to collect your order.
                  </p>
                </div>

                <div className="receipt-details-table">
                  <div className="rd-row">
                    <span>Order ID:</span>
                    <strong>#SS-{selectedReceipt.id}</strong>
                  </div>
                  <div className="rd-row">
                    <span>Pickup Break:</span>
                    <strong>{selectedReceipt.breakSchedule?.name || "Morning Break (10:50 AM)"}</strong>
                  </div>
                  <div className="rd-row">
                    <span>Payment Status:</span>
                    <strong className="text-paid">✓ PAID ONLINE</strong>
                  </div>
                  <div className="rd-row">
                    <span>Order Status:</span>
                    <strong>{selectedReceipt.status}</strong>
                  </div>
                  <div className="rd-divider"></div>
                  <div className="rd-row total">
                    <span>Total Amount:</span>
                    <strong>₹{selectedReceipt.totalAmount}</strong>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="btn-primary-action btn-receipt-done"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Orders;
