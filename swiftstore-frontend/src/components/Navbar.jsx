import React from "react";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";

const Navbar = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "ADMIN";
  const isUser = user?.role === "USER";
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2 className="logo">SwiftStore</h2>
      </div>

      <div className="navbar-right">
        <Link to="/home" className="nav-link">Home</Link>
        {isUser && <Link to="/shop" className="nav-link">Shop</Link>}
        {isUser && <Link to="/cart" className="nav-link">Cart</Link>}
        {isUser && <Link to="/orders" className="nav-link">Orders</Link>}
        {isAdmin && <Link to="/admin-orders" className="nav-link">Customer Orders</Link>}
        {isAdmin && <Link to="/admin" className="nav-link">Add New Products</Link>}

        <button
          onClick={() => {
            localStorage.clear();
            window.location.href = "/login";
          }}
          className="logout-btn"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
