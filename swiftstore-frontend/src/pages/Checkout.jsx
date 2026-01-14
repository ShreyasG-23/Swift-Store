import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/Checkout.css";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);

    const user = JSON.parse(localStorage.getItem("user"));
    if (user) setName(user.name || "");
  }, []);

  const totalPrice = cart.reduce(
    (s, i) => s + (i.price || 0) * (i.quantity || 1),
    0
  );

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("Cart is empty");

    const token = localStorage.getItem("token");
    if (!token) return (window.location.href = "/login");

    setLoading(true);

    try {
      const payload = {
        totalAmount: totalPrice,
        items: cart.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          qty: i.quantity || 1,
        })),
        shippingName: name,
        shippingPhone: phone,
        shippingAddress: address,
      };

      const res = await axios.post("http://localhost:8080/api/orders", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      localStorage.removeItem("cart");
      setCart([]);
      alert("Order placed successfully!");
      navigate("/orders");

    } catch (err) {
      console.error("Checkout error:", err);
      alert(err?.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h2>Shipping Details</h2>

          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" required />
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Shipping address" required />

          <div className="payment-demo">
            <p><strong>Payment:</strong> Demo (no real payment)</p>
            <p>Click confirm to simulate payment and place order.</p>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Placing order..." : `Confirm & Pay — ₹${totalPrice}`}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Order Summary</h2>

          <div className="summary-items">
            {cart.length === 0 ? (
              <p>Your cart is empty</p>
            ) : (
              cart.map((i, idx) => (
                <div key={idx} className="summary-item">
                  <div className="s-left">
                    <img src={i.imageUrl} alt={i.name} />
                    <div>
                      <p className="s-name">{i.name}</p>
                      <p className="s-qty">Qty: {i.quantity || 1}</p>
                    </div>
                  </div>

                  <div className="s-price">
                    ₹{(i.price * (i.quantity || 1)).toFixed(0)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>₹{totalPrice}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
