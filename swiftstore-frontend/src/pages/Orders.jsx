import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Orders.css";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`http://localhost:8080/api/orders/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load orders");
    }
  };

  useEffect(() => {
  fetchOrders();
  const interval = setInterval(fetchOrders, 10000);
  return () => clearInterval(interval);
}, []);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="orders-container">
          <h1>My Orders</h1>
          {orders.length === 0 ? (
            <p>No orders yet.</p>
          ) : (
            <div className="orders-list">
              {orders.map(o => (
                <div className="order-card" key={o.id}>
                  <div className="order-header">
                    <h3>Order #{o.id}</h3>
                    <div>{new Date(o.orderDate).toLocaleString()}</div>
                  </div>

                  <div className="order-items">
                    {o.items && o.items.map((it, idx) => (
                      <div className="order-item" key={idx}>
                        <span>{it.name} × {it.qty}</span>
                        <br></br>
                        <span>₹{(it.price * it.qty).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-footer">
                    <div>Status: <strong>{o.status}</strong></div>
                    <div>Total: ₹{o.totalAmount}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Orders;
