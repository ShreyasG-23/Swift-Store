import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { showToast } from "../services/toast";
import "../styles/AdminOrders.css";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // 'all', 'new', 'preparing', 'ready', 'completed'
  const [slotFilter, setSlotFilter] = useState("all");
  const [breaks, setBreaks] = useState([]);
  const [storeStatus, setStoreStatus] = useState({ isOpen: true, message: "" });
  const [isTogglingStore, setIsTogglingStore] = useState(false);
  const token = localStorage.getItem("token");

  // Fetch Breaks
  const fetchBreaks = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/breaks");
      setBreaks(res.data || []);
    } catch {
      setBreaks([]);
    }
  }, []);

  // Fetch Store Status
  const fetchStoreStatus = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/store/status");
      if (res.data) setStoreStatus(res.data);
    } catch {
      setStoreStatus({ isOpen: true, message: "Canteen is OPEN" });
    }
  }, []);

  // Fetch Live Orders
  const fetchOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/shopkeeper/orders/live", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching live kitchen orders:", err);
      const local = JSON.parse(localStorage.getItem("local_orders") || "[]");
      setOrders(local);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [token]);

  // Initial fetch and automatic kitchen polling every 5 seconds
  useEffect(() => {
    fetchStoreStatus();
    fetchOrders(true);
    fetchBreaks();
    const interval = setInterval(() => {
      fetchOrders(false);
      fetchStoreStatus();
    }, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Store Open / Close Toggle
  const handleToggleStore = async () => {
    setIsTogglingStore(true);
    try {
      const res = await axios.put("http://localhost:8080/api/store/toggle", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStoreStatus(res.data);
      showToast(
        res.data.isOpen
          ? "🟢 Canteen Store is OPEN for student pre-orders!"
          : "🔴 Canteen Store is CLOSED. Pre-orders are paused & alert broadcasted.",
        res.data.isOpen ? "success" : "info"
      );
    } catch (err) {
      console.error("Store toggle failed:", err);
      showToast("Failed to toggle store status", "error");
    } finally {
      setIsTogglingStore(false);
    }
  };

  // Update Order Status
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(
        `http://localhost:8080/api/shopkeeper/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast(
        newStatus === "DELIVERED"
          ? "Order marked as DELIVERED to student! ✅"
          : `Order status updated to ${newStatus}!`,
        "success"
      );
      fetchOrders(false);
    } catch (err) {
      console.warn("Backend update failed, applying locally:", err);
      const updated = orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: newStatus,
              collectedAt: newStatus === "DELIVERED" || newStatus === "COLLECTED" ? new Date().toISOString() : o.collectedAt,
            }
          : o
      );
      setOrders(updated);
      localStorage.setItem("local_orders", JSON.stringify(updated));
      showToast(`Order status updated to ${newStatus}!`, "success");
    }
  };

  // Status column categorizers
  const isNew = (o) => o.status === "ORDER_PLACED" || o.status === "PAYMENT_CONFIRMED";
  const isPrep = (o) => o.status === "PREPARING";
  const isReady = (o) => o.status === "READY_FOR_PICKUP" || o.status === "READY";
  const isDone = (o) => o.status === "COLLECTED" || o.status === "DELIVERED";

  const filteredOrders = orders.filter((o) => {
    if (slotFilter !== "all" && String(o.breakSchedule?.id) !== String(slotFilter)) {
      return false;
    }
    if (activeTab === "new") return isNew(o);
    if (activeTab === "preparing") return isPrep(o);
    if (activeTab === "ready") return isReady(o);
    if (activeTab === "completed") return isDone(o);
    return true;
  });

  const newCount = orders.filter(isNew).length;
  const prepCount = orders.filter(isPrep).length;
  const readyCount = orders.filter(isReady).length;
  const doneCount = orders.filter(isDone).length;

  return (
    <ProtectedRoute>
      <Layout>
        <div className="kitchen-orders-wrapper">
          {/* Top Operational Bar: Store Availability Broadcast */}
          <div className={`store-status-broadcast-banner ${storeStatus.isOpen ? "open" : "closed"}`}>
            <div className="ssb-left">
              <span className="ssb-dot"></span>
              <div>
                <strong className="ssb-title">
                  {storeStatus.isOpen
                    ? "Canteen Store: OPEN FOR PRE-ORDERS"
                    : "Canteen Store: CLOSED / PRE-ORDERS PAUSED"}
                </strong>
                <p className="ssb-sub">
                  {storeStatus.isOpen
                    ? "Students across campus can browse the menu and submit pre-orders for upcoming breaks."
                    : "Pre-orders are blocked on student screens. An alert banner notifies students that the canteen is currently closed."}
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleStore}
              disabled={isTogglingStore}
              className={`btn-store-toggle ${storeStatus.isOpen ? "btn-close-store" : "btn-open-store"}`}
            >
              {isTogglingStore
                ? "Updating..."
                : storeStatus.isOpen
                ? "🔴 Close Store (Pause Orders)"
                : "🟢 Open Store (Accept Orders)"}
            </button>
          </div>

          {/* Header */}
          <div className="ko-header-strip">
            <div>
              <span className="ko-pretitle">CANTEEN KITCHEN DISPATCH</span>
              <h1 className="ko-main-title">Live Kitchen Queue</h1>
            </div>

            <div className="ko-stat-badges">
              <span className="ko-badge new">New: {newCount}</span>
              <span className="ko-badge prep">In Kitchen: {prepCount}</span>
              <span className="ko-badge ready">Ready at Counter: {readyCount}</span>
              <span className="ko-badge completed">Delivered: {doneCount}</span>
            </div>
          </div>

          {/* Controls: Break Slot Filter & View Tabs */}
          <div className="ko-controls-bar">
            {/* View Tabs */}
            <div className="ko-tabs">
              <button
                className={`ko-tab ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All Orders ({orders.length})
              </button>
              <button
                className={`ko-tab ${activeTab === "new" ? "active" : ""}`}
                onClick={() => setActiveTab("new")}
              >
                New ({newCount})
              </button>
              <button
                className={`ko-tab ${activeTab === "preparing" ? "active" : ""}`}
                onClick={() => setActiveTab("preparing")}
              >
                Preparing ({prepCount})
              </button>
              <button
                className={`ko-tab ${activeTab === "ready" ? "active" : ""}`}
                onClick={() => setActiveTab("ready")}
              >
                Ready for Pickup ({readyCount})
              </button>
              <button
                className={`ko-tab ${activeTab === "completed" ? "active" : ""}`}
                onClick={() => setActiveTab("completed")}
              >
                Delivered ({doneCount})
              </button>
            </div>

            {/* Break Filter */}
            <div className="ko-break-filter">
              <span>Filter by Break Slot:</span>
              <select value={slotFilter} onChange={(e) => setSlotFilter(e.target.value)}>
                <option value="all">All Break Slots</option>
                {breaks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.startTime?.slice(0, 5)} – {b.endTime?.slice(0, 5)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && orders.length === 0 ? (
            <div className="ko-loading-state">
              <div className="ko-spinner"></div>
              <p>Syncing live canteen orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="ko-empty-state">
              <span className="empty-icon">🍳</span>
              <h2>No orders in this queue</h2>
              <p>New pre-orders placed by students will appear in real time.</p>
            </div>
          ) : (
            <div className="ko-orders-grid">
              {filteredOrders.map((order) => {
                const items = order.orderItems || order.items || [];
                const elapsedMins = Math.round(
                  (Date.now() - new Date(order.orderDate || Date.now()).getTime()) / 60000
                );
                const isDelayed = elapsedMins > 10 && !isDone(order);

                const pickupSlotDisplay =
                  order.pickupSlot ||
                  (order.breakSchedule?.name
                    ? `${order.breakSchedule.name} (${order.breakSchedule.startTime?.slice(0, 5)} – ${order.breakSchedule.endTime?.slice(0, 5)})`
                    : "Morning Break (10:50 – 11:10 AM)");

                const paymentModeDisplay = order.paymentMethod || "UPI / GPay";

                return (
                  <div
                    key={order.id}
                    className={`ko-order-card ${isDelayed ? "delayed" : ""} ${
                      isReady(order) ? "ready" : ""
                    } ${isDone(order) ? "completed-card" : ""}`}
                  >
                    {/* Card Top: Token & Timing */}
                    <div className="koc-header">
                      <div className="koc-token-row">
                        <span className="koc-token">{order.tokenNumber || `#TK-${order.id}`}</span>
                        {isDelayed && <span className="delayed-tag">⚠️ Delayed ({elapsedMins}m)</span>}
                      </div>

                      <span className="koc-time">
                        {new Date(order.orderDate || Date.now()).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Student Info */}
                    <div className="koc-student-row">
                      <span className="student-name">
                        👤 <strong>{order.user?.name || order.user?.email || "Student"}</strong>
                      </span>
                      <span className="student-email">{order.user?.email}</span>
                    </div>

                    {/* Scheduled Break Slot Badge (Prominently Highlighted) */}
                    <div className="koc-slot-badge-container">
                      <span className="koc-badge-label">Scheduled Pickup:</span>
                      <div className="koc-slot-badge">
                        <span className="slot-clock">⏰</span>
                        <strong>{pickupSlotDisplay}</strong>
                      </div>
                    </div>

                    {/* Payment Mode Badge (Prominently Highlighted) */}
                    <div className="koc-payment-badge-container">
                      <span className="koc-badge-label">Payment Mode:</span>
                      <div className="koc-payment-badge">
                        <span className="pay-icon">💳</span>
                        <strong>{paymentModeDisplay}</strong>
                        <span className={`pay-status-pill ${order.paymentStatus === "PAID" ? "paid" : "unpaid"}`}>
                          {order.paymentStatus === "PAID" ? `✓ PAID (₹${order.totalAmount})` : "UNPAID"}
                        </span>
                      </div>
                    </div>

                    {/* Items to Prepare */}
                    <div className="koc-items-box">
                      <div className="koc-items-label">Food Items to Prepare:</div>
                      <div className="koc-items-list">
                        {items.length === 0 ? (
                          <span className="no-items">Custom meal order</span>
                        ) : (
                          items.map((it, i) => (
                            <div key={i} className="koc-item-line">
                              <span className="koc-item-qty">{it.quantity || it.qty || 1}x</span>
                              <span className="koc-item-name">{it.productName || it.name}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {order.notes && (
                      <div className="koc-notes-box">
                        <strong>Kitchen Note:</strong> {order.notes}
                      </div>
                    )}

                    {/* Action Pipeline Buttons */}
                    <div className="koc-actions-bar">
                      {!isDone(order) && (
                        <>
                          {isNew(order) && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, "PREPARING")}
                              className="btn-koc-action btn-prep"
                            >
                              🍳 Start Preparing
                            </button>
                          )}

                          {isPrep(order) && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, "READY_FOR_PICKUP")}
                              className="btn-koc-action btn-ready"
                            >
                              🍱 Mark Ready
                            </button>
                          )}

                          <button
                            onClick={() => handleUpdateStatus(order.id, "DELIVERED")}
                            className="btn-koc-action btn-deliver"
                          >
                            ✅ Mark as Delivered
                          </button>
                        </>
                      )}

                      {isDone(order) && (
                        <span className="koc-delivered-stamp">
                          ✓ Delivered to Student on{" "}
                          {new Date(order.collectedAt || order.orderDate).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default AdminOrders;
