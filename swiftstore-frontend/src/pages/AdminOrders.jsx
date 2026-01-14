import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import "../styles/AdminOrders.css";

const AdminOrders = () => {
  const [groupedOrders, setGroupedOrders] = useState({});
  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const orders = res.data;
      const grouped = orders.reduce((acc, order) => {
        const userEmail = order.user?.email || "Unknown";
        if (!acc[userEmail]) acc[userEmail] = [];
        acc[userEmail].push(order);
        return acc;
      }, {});
      setGroupedOrders(grouped);
    } catch (err) {
      console.error("Error fetching admin orders:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); 
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (orderId) => {
    try {
      await axios.put(
        `http://localhost:8080/api/orders/${orderId}/status`,
        { status: "Delivered" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders();
    } catch (err) {
      console.error("Error updating order:", err);
    }
  };
useEffect(() => {
  fetchOrders();
  const interval = setInterval(fetchOrders, 10000); 
  return () => clearInterval(interval);
}, []);

  return (
    <Layout>
      <div className="admin-orders-container">
        <h1 className="admin-orders-title">📦 Manage Orders</h1>

        {Object.keys(groupedOrders).length === 0 ? (
          <p className="no-orders">No orders available.</p>
        ) : (
          Object.entries(groupedOrders).map(([email, orders]) => (
            <div key={email} className="user-group">
              <h2 className="user-email">{email}</h2>
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Items</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>
                        {new Date(order.orderDate).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>₹{order.totalAmount}</td>
                      <td
                        className={
                          order.status === "Delivered"
                            ? "delivered"
                            : "processing"
                        }
                      >
                        {order.status}
                      </td>
                      <td>
                        {order.items &&
                          order.items.map((it, idx) => (
                            <div key={idx}>
                              {it.name} × {it.qty}
                            </div>
                          ))}
                      </td>
                      <td>
                        {order.status !== "Delivered" && (
                          <button
                            className="deliver-btn"
                            onClick={() => handleStatusChange(order.id)}
                          >
                            Mark Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
};

export default AdminOrders;
