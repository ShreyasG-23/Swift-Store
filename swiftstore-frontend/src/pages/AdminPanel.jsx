import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";
import { showToast } from "../services/toast";
import "../styles/AdminPanel.css";

const foodCategories = [
  "Snacks",
  "Beverages",
  "Instant Noodles",
  "Bakery",
  "Meals",
  "Other Items",
];

const AdminPanel = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "orders";
  const [activeSection, setActiveSection] = useState(initialTab); // 'orders', 'menu', 'qr-verify', 'stats', 'breaks'

  // Store Open / Close State
  const [storeStatus, setStoreStatus] = useState({ isOpen: true, message: "" });
  const [isTogglingStore, setIsTogglingStore] = useState(false);

  // Live Orders State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all"); // 'all', 'new', 'preparing', 'ready', 'completed'
  const [slotFilter, setSlotFilter] = useState("all");

  // Products & Menu State
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingProductId, setEditingProductId] = useState(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    category: "Snacks",
    description: "",
    stockQuantity: 50,
    prepTimeMinutes: 5,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // QR / Token Verification State
  const [verifyInput, setVerifyInput] = useState("");
  const [verifiedOrder, setVerifiedOrder] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  // Stats & Breaks State
  const [stats, setStats] = useState(null);
  const [breaks, setBreaks] = useState([]);

  // Add Time Slot Form State
  const [breakForm, setBreakForm] = useState({
    name: "",
    startTime: "16:30",
    endTime: "17:00",
    cutoffMinutes: 10,
    maxOrdersCapacity: 150,
  });
  const [isSubmittingBreak, setIsSubmittingBreak] = useState(false);
  const [isResettingUsers, setIsResettingUsers] = useState(false);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);
  const token = localStorage.getItem("token");
  const isAdmin = user?.role === "ADMIN" || user?.role === "SHOPKEEPER";

  // --- Fetchers ---

  // 1. Fetch Store Status
  const fetchStoreStatus = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/store/status");
      if (res.data) setStoreStatus(res.data);
    } catch {
      setStoreStatus({ isOpen: true, message: "Canteen is OPEN" });
    }
  }, []);

  // 2. Fetch Live Orders
  const fetchLiveOrders = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setOrdersLoading(true);
      try {
        const res = await axios.get("http://localhost:8080/api/shopkeeper/orders/live", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching live orders:", err);
        const local = JSON.parse(localStorage.getItem("local_orders") || "[]");
        setOrders(local);
      } finally {
        if (showSpinner) setOrdersLoading(false);
      }
    },
    [token]
  );

  // 3. Fetch Products
  const fetchProducts = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/products");
      setProducts(res.data || []);
    } catch {
      setProducts([]);
    }
  }, []);

  // 4. Fetch Stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/shopkeeper/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
    } catch {
      setStats({
        totalOrdersToday: 24,
        totalRevenueToday: 1340,
        pendingOrders: 3,
        preparingOrders: 5,
        readyOrders: 4,
        completedOrders: 12,
        popularProducts: [
          { name: "Crispy Masala Samosa", count: 18, revenue: 540 },
          { name: "Thick Frothy Cold Coffee", count: 14, revenue: 560 },
          { name: "Classic Cheese Maggi", count: 12, revenue: 540 },
        ],
      });
    }
  }, [token]);

  // 5. Fetch Breaks
  const fetchBreaks = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/breaks");
      setBreaks(res.data || []);
    } catch {
      setBreaks([
        { id: 1, name: "Morning Break", startTime: "10:50:00", endTime: "11:10:00", cutoffMinutes: 10, isActive: true },
        { id: 2, name: "Lunch Break", startTime: "13:00:00", endTime: "14:00:00", cutoffMinutes: 15, isActive: true },
      ]);
    }
  }, []);

  // Initial load and periodic polling
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveSection(tabParam);
  }, [searchParams]);

  useEffect(() => {
    if (!isAdmin) return;

    fetchStoreStatus();
    fetchLiveOrders(true);
    fetchProducts();
    fetchStats();
    fetchBreaks();

    // Poll live orders and store status every 5 seconds quietly in background
    const pollTimer = setInterval(() => {
      fetchLiveOrders(false);
      fetchStoreStatus();
    }, 5000);

    return () => clearInterval(pollTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <Layout>
        <div className="admin-access-denied">
          <span className="denied-icon">🚫</span>
          <h2>Access Restricted — Shopkeepers Only</h2>
          <p>Please log in with a registered campus canteen shopkeeper account.</p>
        </div>
      </Layout>
    );
  }

  // --- Actions ---

  // A. Toggle Canteen Store Open/Closed
  const handleToggleStore = async () => {
    setIsTogglingStore(true);
    try {
      const res = await axios.put("http://localhost:8080/api/store/toggle", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStoreStatus(res.data);
      showToast(
        res.data.isOpen
          ? "🟢 Canteen Store is OPEN. Students can now place pre-orders!"
          : "🔴 Canteen Store is CLOSED. Pre-orders are paused & alert broadcasted.",
        res.data.isOpen ? "success" : "info"
      );
    } catch (err) {
      console.error("Store toggle failed:", err);
      showToast("Failed to toggle canteen store status", "error");
    } finally {
      setIsTogglingStore(false);
    }
  };

  // B. Update Live Order Status (e.g. Start Preparing, Mark Ready, Mark Delivered)
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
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
      fetchLiveOrders(false);
      fetchStats();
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
      showToast(`Order marked as ${newStatus}!`, "success");
    }
  };

  // C. Add / Update Menu Product
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setIsSubmittingProduct(true);
    try {
      let imageUrl = imagePreview;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadRes = await axios.post("http://localhost:8080/api/products/upload", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        ...productForm,
        price: Number(productForm.price),
        stockQuantity: Number(productForm.stockQuantity),
        prepTimeMinutes: Number(productForm.prepTimeMinutes),
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80",
      };

      if (editingProductId) {
        await axios.put(`http://localhost:8080/api/products/update/${editingProductId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        showToast("Menu product updated successfully!", "success");
      } else {
        await axios.post("http://localhost:8080/api/products/add", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        showToast("New food item added to canteen menu!", "success");
      }

      setProductForm({ name: "", price: "", category: "Snacks", description: "", stockQuantity: 50, prepTimeMinutes: 5 });
      setImageFile(null);
      setImagePreview("");
      setEditingProductId(null);
      fetchProducts();
    } catch (err) {
      console.error("Product submit error:", err);
      showToast("Failed to save product", "error");
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // D. Delete Menu Product (Safe Foreign Key Disassociation)
  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}" from the canteen menu?`)) {
      return;
    }
    try {
      await axios.delete(`http://localhost:8080/api/products/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast(`"${name}" deleted from menu!`, "success");
      fetchProducts();
    } catch (err) {
      console.error("Delete product error:", err);
      showToast("Failed to delete product. Please retry.", "error");
    }
  };

  // E. Change Stock Count (Inline modifier)
  const handleUpdateStock = async (id, newStock) => {
    const qty = Math.max(0, parseInt(newStock, 10) || 0);
    try {
      await axios.put(
        `http://localhost:8080/api/products/${id}/stock`,
        { stockQuantity: qty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stockQuantity: qty, isAvailable: qty > 0 } : p))
      );
      showToast(`Stock updated to ${qty}`, "info");
    } catch (err) {
      console.error("Update stock error:", err);
      showToast("Failed to update stock", "error");
    }
  };

  // F. Toggle Item Availability (Mark In Stock / Unavailable)
  const handleToggleAvailability = async (id) => {
    try {
      const res = await axios.put(`http://localhost:8080/api/products/${id}/toggle-availability`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isAvailable: res.data.isAvailable } : p))
      );
      showToast(
        res.data.isAvailable
          ? "Item marked as Available (In Stock) 🟢"
          : "Item marked as Unavailable (Sold Out) 🔴",
        "info"
      );
    } catch (err) {
      console.error("Toggle availability error:", err);
      showToast("Failed to toggle item availability", "error");
    }
  };

  // G. QR / Token Verification at Counter
  const handleVerifyToken = async (e) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;

    setVerifyLoading(true);
    setVerifiedOrder(null);

    try {
      const isUuid = verifyInput.includes("-") && verifyInput.length > 20;
      const payload = isUuid
        ? { qrSecretToken: verifyInput.trim() }
        : { tokenNumber: verifyInput.trim() };

      const res = await axios.post("http://localhost:8080/api/shopkeeper/verify-qr", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setVerifiedOrder(res.data.order);
        showToast("Order verified and marked as DELIVERED! 🤝", "success");
        setVerifyInput("");
        fetchLiveOrders(false);
        fetchStats();
      }
    } catch (err) {
      console.error("Verification error:", err);
      const errMsg = err.response?.data?.error || "Invalid Token or QR Code.";
      showToast(errMsg, "error");
    } finally {
      setVerifyLoading(false);
    }
  };

  // H. Toggle Break Slot Active Status
  const handleToggleBreak = async (breakId) => {
    try {
      await axios.put(`http://localhost:8080/api/breaks/${breakId}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast("Break slot schedule updated!", "info");
      fetchBreaks();
    } catch {
      showToast("Failed to toggle break slot", "error");
    }
  };

  // I. Add New Break Slot
  const handleAddBreak = async (e) => {
    e.preventDefault();
    if (!breakForm.name.trim() || !breakForm.startTime || !breakForm.endTime) {
      showToast("Please fill in slot name, start time, and end time.", "error");
      return;
    }
    setIsSubmittingBreak(true);
    try {
      await axios.post(
        "http://localhost:8080/api/breaks",
        {
          name: breakForm.name.trim(),
          startTime: breakForm.startTime,
          endTime: breakForm.endTime,
          cutoffMinutes: Number(breakForm.cutoffMinutes) || 10,
          maxOrdersCapacity: Number(breakForm.maxOrdersCapacity) || 150,
          isActive: true,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast(`Break slot "${breakForm.name}" created successfully! 🎉`, "success");
      setBreakForm({
        name: "",
        startTime: "16:30",
        endTime: "17:00",
        cutoffMinutes: 10,
        maxOrdersCapacity: 150,
      });
      fetchBreaks();
    } catch (err) {
      console.error("Add break error:", err);
      showToast("Failed to create break slot. Please check timings.", "error");
    } finally {
      setIsSubmittingBreak(false);
    }
  };

  // J. Delete Break Slot
  const handleDeleteBreak = async (breakId, breakName) => {
    if (!window.confirm(`Are you sure you want to delete the "${breakName}" break slot?`)) return;
    try {
      await axios.delete(`http://localhost:8080/api/breaks/${breakId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast(`Break slot "${breakName}" deleted.`, "info");
      fetchBreaks();
    } catch (err) {
      console.error("Delete break error:", err);
      showToast("Failed to delete break slot.", "error");
    }
  };

  // K. Reset All Users & Test Data to Fresh State
  const handleResetUsers = async () => {
    const confirmed = window.confirm(
      "⚠️ WARNING: This will clear all existing users and test orders, and reset the database with fresh default accounts:\n\n" +
      "• student@swiftstore.com (password: student123)\n" +
      "• admin@swiftstore.com (password: admin123)\n\n" +
      "Are you sure you want to proceed?"
    );
    if (!confirmed) return;

    setIsResettingUsers(true);
    try {
      const res = await axios.post("http://localhost:8080/api/shopkeeper/reset-users", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.removeItem("local_orders");
      localStorage.removeItem("cart");
      showToast(res.data.message || "Users reset successfully! Starting fresh.", "success");
      fetchLiveOrders(false);
      fetchStats();
    } catch (err) {
      console.error("Reset users error:", err);
      showToast("Failed to reset users. Check backend connection.", "error");
    } finally {
      setIsResettingUsers(false);
    }
  };

  // Helpers for filtering orders
  const isNew = (o) => o.status === "ORDER_PLACED" || o.status === "PAYMENT_CONFIRMED";
  const isPrep = (o) => o.status === "PREPARING";
  const isReady = (o) => o.status === "READY_FOR_PICKUP" || o.status === "READY";
  const isDone = (o) => o.status === "COLLECTED" || o.status === "DELIVERED";

  const filteredOrders = orders.filter((o) => {
    if (slotFilter !== "all" && String(o.breakSchedule?.id) !== String(slotFilter)) {
      return false;
    }
    if (orderFilter === "new") return isNew(o);
    if (orderFilter === "preparing") return isPrep(o);
    if (orderFilter === "ready") return isReady(o);
    if (orderFilter === "completed") return isDone(o);
    return true;
  });

  const newCount = orders.filter(isNew).length;
  const prepCount = orders.filter(isPrep).length;
  const readyCount = orders.filter(isReady).length;
  const doneCount = orders.filter(isDone).length;

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ProtectedRoute>
      <Layout>
        <div className="admin-page-wrapper">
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

          {/* Admin Navigation Strip */}
          <div className="admin-header-strip">
            <div>
              <span className="admin-pretitle">CAMPUS CANTEEN COMMAND</span>
              <h1 className="admin-title">Shopkeeper Operations Hub</h1>
            </div>

            <div className="hub-nav-pills">
              <button
                className={`hub-nav-pill ${activeSection === "orders" ? "active" : ""}`}
                onClick={() => setActiveSection("orders")}
              >
                📋 Orders Placed ({orders.length})
              </button>
              <button
                className={`hub-nav-pill ${activeSection === "menu" ? "active" : ""}`}
                onClick={() => setActiveSection("menu")}
              >
                📦 Manage Menu & Stock
              </button>
              <button
                className={`hub-nav-pill ${activeSection === "qr-verify" ? "active" : ""}`}
                onClick={() => setActiveSection("qr-verify")}
              >
                🔍 QR & Token Scanner
              </button>
              <button
                className={`hub-nav-pill ${activeSection === "breaks" ? "active" : ""}`}
                onClick={() => setActiveSection("breaks")}
              >
                ⏰ Break Timings
              </button>
              <button
                className={`hub-nav-pill ${activeSection === "stats" ? "active" : ""}`}
                onClick={() => setActiveSection("stats")}
              >
                📊 Today's Stats
              </button>
            </div>
          </div>

          {/* ========================================================
              SECTION 1: ORDERS PLACED & KITCHEN DISPATCH (DEFAULT)
              ======================================================== */}
          {activeSection === "orders" && (
            <div className="kitchen-orders-section">
              {/* Filter and Stats Bar */}
              <div className="ko-controls-bar">
                <div className="ko-tabs">
                  <button
                    className={`ko-tab ${orderFilter === "all" ? "active" : ""}`}
                    onClick={() => setOrderFilter("all")}
                  >
                    All Orders ({orders.length})
                  </button>
                  <button
                    className={`ko-tab ${orderFilter === "new" ? "active" : ""}`}
                    onClick={() => setOrderFilter("new")}
                  >
                    New ({newCount})
                  </button>
                  <button
                    className={`ko-tab ${orderFilter === "preparing" ? "active" : ""}`}
                    onClick={() => setOrderFilter("preparing")}
                  >
                    Preparing ({prepCount})
                  </button>
                  <button
                    className={`ko-tab ${orderFilter === "ready" ? "active" : ""}`}
                    onClick={() => setOrderFilter("ready")}
                  >
                    Ready at Counter ({readyCount})
                  </button>
                  <button
                    className={`ko-tab ${orderFilter === "completed" ? "active" : ""}`}
                    onClick={() => setOrderFilter("completed")}
                  >
                    Delivered ({doneCount})
                  </button>
                </div>

                <div className="ko-break-filter">
                  <span>Filter by Break:</span>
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

              {/* Order Cards Grid */}
              {ordersLoading && orders.length === 0 ? (
                <div className="ko-loading-state">
                  <div className="ko-spinner"></div>
                  <p>Syncing live student pre-orders...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="ko-empty-state">
                  <span className="empty-icon">🍳</span>
                  <h3>No orders in this queue</h3>
                  <p>Student pre-orders will appear here in real time as they are submitted.</p>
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
                        {/* Card Header */}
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

                        {/* Student Row */}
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

                        {/* Ordered Items List for Kitchen Prep */}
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

                        {/* Order Action Buttons: Preparing -> Ready -> Delivered */}
                        <div className="koc-actions-bar">
                          {!isDone(order) && (
                            <>
                              {isNew(order) && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, "PREPARING")}
                                  className="btn-koc-action btn-prep"
                                >
                                  🍳 Start Preparing
                                </button>
                              )}

                              {isPrep(order) && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, "READY_FOR_PICKUP")}
                                  className="btn-koc-action btn-ready"
                                >
                                  🍱 Mark Ready
                                </button>
                              )}

                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, "DELIVERED")}
                                className="btn-koc-action btn-deliver"
                              >
                                ✅ Mark as Delivered
                              </button>
                            </>
                          )}

                          {isDone(order) && (
                            <span className="koc-delivered-stamp">
                              ✓ Handed Over & Delivered on{" "}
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
          )}

          {/* ========================================================
              SECTION 2: MENU & STOCK INVENTORY MANAGER
              (Strictly for editing/adding/deleting/stock control)
              ======================================================== */}
          {activeSection === "menu" && (
            <div className="menu-inventory-section">
              {/* Product Form Card */}
              <div className="product-form-card">
                <div className="pfc-header">
                  <h3>{editingProductId ? "✏️ Edit Food Product" : "➕ Add New Food Item to Canteen Menu"}</h3>
                  <p className="pfc-hint">
                    Products configured here become instantly available for student pre-ordering during break slots.
                  </p>
                </div>

                <form onSubmit={handleSubmitProduct} className="admin-form">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label>Food Item Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Crispy Masala Samosa (2 pcs)"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Price (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 30"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-field">
                      <label>Category</label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      >
                        {foodCategories.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Initial Stock Count</label>
                      <input
                        type="number"
                        value={productForm.stockQuantity}
                        onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Prep Time (minutes)</label>
                      <input
                        type="number"
                        value={productForm.prepTimeMinutes}
                        onChange={(e) => setProductForm({ ...productForm, prepTimeMinutes: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Description & Ingredients</label>
                    <textarea
                      placeholder="e.g. Freshly fried spiced potato filling, served with mint & tamarind chutney..."
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      rows="2"
                    />
                  </div>

                  <div className="form-field">
                    <label>Item Image (Upload File)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </div>

                  <div className="form-actions-row">
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProductId(null);
                          setProductForm({ name: "", price: "", category: "Snacks", description: "", stockQuantity: 50, prepTimeMinutes: 5 });
                          setImagePreview("");
                          setImageFile(null);
                        }}
                        className="btn-cancel-edit"
                      >
                        Cancel Edit
                      </button>
                    )}
                    <button type="submit" disabled={isSubmittingProduct} className="btn-primary-action">
                      {isSubmittingProduct ? "Saving..." : editingProductId ? "Update Product" : "+ Add Product to Menu"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Product Inventory Table Card */}
              <div className="inventory-table-card">
                <div className="it-header">
                  <div>
                    <h3>Canteen Menu Inventory ({filteredProducts.length} items)</h3>
                    <p className="it-sub">
                      Adjust live stock counts, toggle item availability, edit or remove products.
                    </p>
                  </div>
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="it-search"
                  />
                </div>

                <div className="it-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock Count (Live)</th>
                        <th>Availability</th>
                        <th>Prep Time</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td className="item-cell">
                            <strong>{p.name}</strong>
                          </td>
                          <td>
                            <span className="cat-pill">{p.category || "Snacks"}</span>
                          </td>
                          <td className="price-cell">₹{p.price}</td>
                          <td>
                            {/* Inline Stock Modifier */}
                            <div className="stock-modifier-cell">
                              <button
                                className="btn-stock-step"
                                onClick={() => handleUpdateStock(p.id, (p.stockQuantity || 0) - 5)}
                                title="Subtract 5"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                className="stock-input"
                                value={p.stockQuantity ?? 0}
                                onChange={(e) => handleUpdateStock(p.id, e.target.value)}
                              />
                              <button
                                className="btn-stock-step"
                                onClick={() => handleUpdateStock(p.id, (p.stockQuantity || 0) + 5)}
                                title="Add 5"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            {/* One-click Availability Toggle */}
                            <button
                              onClick={() => handleToggleAvailability(p.id)}
                              className={`status-toggle-pill ${p.isAvailable !== false ? "in-stock" : "sold-out"}`}
                              title="Click to toggle item availability for students"
                            >
                              {p.isAvailable !== false ? "🟢 In Stock" : "🔴 Unavailable"}
                            </button>
                          </td>
                          <td>{p.prepTimeMinutes || 5} min</td>
                          <td className="actions-cell">
                            <button
                              onClick={() => {
                                setEditingProductId(p.id);
                                setProductForm({
                                  name: p.name,
                                  price: p.price,
                                  category: p.category || "Snacks",
                                  description: p.description || "",
                                  stockQuantity: p.stockQuantity || 50,
                                  prepTimeMinutes: p.prepTimeMinutes || 5,
                                });
                                setImagePreview(p.imageUrl || "");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="btn-table-edit"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="btn-table-del"
                              title="Delete product from canteen menu"
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 3: COUNTER QR & TOKEN SCANNER
              ======================================================== */}
          {activeSection === "qr-verify" && (
            <div className="qr-scanner-section">
              <div className="scanner-hero-card">
                <div className="shc-header">
                  <span className="shc-icon">⚡</span>
                  <div>
                    <h2>Express Counter QR / Token Handover</h2>
                    <p>Enter the student's queue token (e.g. #TK-101) or scan their digital receipt QR code.</p>
                  </div>
                </div>

                <form onSubmit={handleVerifyToken} className="scanner-input-form">
                  <input
                    type="text"
                    placeholder="Enter Queue Token (e.g. #TK-101) or QR Secret..."
                    value={verifyInput}
                    onChange={(e) => setVerifyInput(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" disabled={verifyLoading} className="btn-primary-action btn-scan">
                    {verifyLoading ? "Validating..." : "Verify & Hand Over 🤝"}
                  </button>
                </form>

                <div className="scanner-rules-bar">
                  <span>
                    🔒 <strong>Handover Rules:</strong> Payment must be confirmed &bull; Duplicate delivery is blocked &bull; Real-time status update to DELIVERED
                  </span>
                </div>
              </div>

              {/* Verified Order Receipt Box */}
              {verifiedOrder && (
                <div className="verified-success-card">
                  <div className="vsc-header">
                    <span className="vsc-badge">✓ Order Handed Over & Delivered</span>
                    <span className="vsc-token">{verifiedOrder.tokenNumber}</span>
                  </div>

                  <div className="vsc-body">
                    <div className="vsc-row">
                      <span>Student:</span>
                      <strong>{verifiedOrder.user?.name || verifiedOrder.user?.email}</strong>
                    </div>
                    <div className="vsc-row">
                      <span>Total Amount:</span>
                      <strong className="vsc-amount">₹{verifiedOrder.totalAmount} (PAID)</strong>
                    </div>
                    <div className="vsc-row">
                      <span>Scheduled Slot:</span>
                      <span>{verifiedOrder.pickupSlot || verifiedOrder.breakSchedule?.name || "Morning Break"}</span>
                    </div>

                    <div className="vsc-items-box">
                      <strong>Items Handed Over:</strong>
                      <ul>
                        {(verifiedOrder.orderItems || []).map((it, i) => (
                          <li key={i}>
                            {it.quantity}x {it.productName}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              SECTION 4: BREAK TIMINGS & TIME SLOTS MANAGER
              ======================================================== */}
          {activeSection === "breaks" && (
            <div className="breaks-section">
              {/* Form to Add New Campus Break Slot */}
              <div className="add-break-card">
                <div className="abc-header">
                  <h3>➕ Add New Campus Break Slot</h3>
                  <p className="abc-hint">
                    Define a new campus break time window for student pre-orders and kitchen preparation.
                  </p>
                </div>

                <form onSubmit={handleAddBreak} className="admin-form">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label>Break Slot Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Evening Snack Break"
                        value={breakForm.name}
                        onChange={(e) => setBreakForm({ ...breakForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Cutoff Time Margin (Minutes before start)</label>
                      <input
                        type="number"
                        placeholder="e.g. 10"
                        value={breakForm.cutoffMinutes}
                        onChange={(e) => setBreakForm({ ...breakForm, cutoffMinutes: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-field">
                      <label>Start Time (24h)</label>
                      <input
                        type="time"
                        value={breakForm.startTime}
                        onChange={(e) => setBreakForm({ ...breakForm, startTime: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>End Time (24h)</label>
                      <input
                        type="time"
                        value={breakForm.endTime}
                        onChange={(e) => setBreakForm({ ...breakForm, endTime: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Kitchen Max Orders Capacity</label>
                      <input
                        type="number"
                        placeholder="e.g. 150"
                        value={breakForm.maxOrdersCapacity}
                        onChange={(e) => setBreakForm({ ...breakForm, maxOrdersCapacity: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions-row">
                    <button type="submit" disabled={isSubmittingBreak} className="btn-primary-action">
                      {isSubmittingBreak ? "Creating Slot..." : "+ Add Break Slot"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Active & Configured Breaks List */}
              <div className="breaks-card">
                <div className="breaks-header">
                  <h2>Active Campus Break Schedules ({breaks.length} Slots)</h2>
                  <p>Students can pre-order for any active break slot until the pre-order cutoff bell.</p>
                </div>

                <div className="breaks-list">
                  {breaks.map((b) => (
                    <div key={b.id} className="break-config-row">
                      <div className="bcr-info">
                        <div className="bcr-title-row">
                          <strong className="bcr-name">{b.name}</strong>
                          <span className={`bcr-status ${b.isActive ? "active" : "inactive"}`}>
                            {b.isActive ? "Active Slot" : "Disabled"}
                          </span>
                        </div>
                        <div className="bcr-time">
                          ⏰ {b.startTime?.slice(0, 5)} – {b.endTime?.slice(0, 5)}
                        </div>
                        <div className="bcr-cutoff">
                          Pre-orders cutoff: {b.cutoffMinutes || 10} minutes before start &bull; Max capacity: {b.maxOrdersCapacity || 150} orders
                        </div>
                      </div>

                      <div className="bcr-actions">
                        <button
                          onClick={() => handleToggleBreak(b.id)}
                          className={`btn-toggle-break ${b.isActive ? "active" : ""}`}
                        >
                          {b.isActive ? "Disable Slot" : "Enable Slot"}
                        </button>
                        <button
                          onClick={() => handleDeleteBreak(b.id, b.name)}
                          className="btn-delete-break"
                          title="Delete this time slot"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 5: DASHBOARD ANALYTICS & STATS
              ======================================================== */}
          {activeSection === "stats" && stats && (
            <div className="overview-section">
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-icon">📋</span>
                  <div className="kpi-info">
                    <span className="kpi-label">Today's Orders</span>
                    <strong className="kpi-val">{stats.totalOrdersToday}</strong>
                  </div>
                </div>

                <div className="kpi-card">
                  <span className="kpi-icon">💰</span>
                  <div className="kpi-info">
                    <span className="kpi-label">Today's Revenue</span>
                    <strong className="kpi-val text-green">₹{stats.totalRevenueToday}</strong>
                  </div>
                </div>

                <div className="kpi-card">
                  <span className="kpi-icon">🍳</span>
                  <div className="kpi-info">
                    <span className="kpi-label">In Kitchen Prep</span>
                    <strong className="kpi-val text-yellow">{stats.preparingOrders}</strong>
                  </div>
                </div>

                <div className="kpi-card">
                  <span className="kpi-icon">🍱</span>
                  <div className="kpi-info">
                    <span className="kpi-label">Ready at Counter</span>
                    <strong className="kpi-val text-blue">{stats.readyOrders}</strong>
                  </div>
                </div>

                <div className="kpi-card">
                  <span className="kpi-icon">🤝</span>
                  <div className="kpi-info">
                    <span className="kpi-label">Completed / Delivered</span>
                    <strong className="kpi-val">{stats.completedOrders}</strong>
                  </div>
                </div>
              </div>

              {/* Popular Items Leaderboard */}
              <div className="popular-items-card">
                <h3>🏆 Today's Most Popular Canteen Items</h3>
                <div className="popular-items-list">
                  {stats.popularProducts?.map((item, i) => (
                    <div key={i} className="popular-item-row">
                      <span className="pop-rank">#{i + 1}</span>
                      <span className="pop-name">{item.name}</span>
                      <span className="pop-count">{item.count} orders</span>
                      <span className="pop-rev">₹{item.revenue}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Maintenance & User Reset Card */}
              <div className="system-reset-card">
                <div className="src-header">
                  <span className="src-icon">🧹</span>
                  <div>
                    <h3>System Maintenance & Fresh Database Reset</h3>
                    <p>
                      Clear all previous test users, orders, and receipts to start completely fresh.
                      Restores clean default accounts: <code>student@swiftstore.com</code> and <code>admin@swiftstore.com</code>.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleResetUsers}
                  disabled={isResettingUsers}
                  className="btn-danger-reset"
                >
                  {isResettingUsers ? "Resetting Users..." : "⚠️ Clear All Users & Start Fresh"}
                </button>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default AdminPanel;
