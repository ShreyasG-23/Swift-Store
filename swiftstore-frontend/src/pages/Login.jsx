import React, { useState } from "react";
import axios from "axios";
import "../styles/Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      alert("✅ Login successful!");

      if (user.role === "ADMIN") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/home";
      }
    } catch (error) {
      console.error("Login failed:", error);
      alert(error.response?.data?.error || "Invalid credentials");
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        
        <div className="welcome-text">
          <h2>Welcome Back!</h2>
          <p>Shop smart. Shop swift.</p>
        </div>
        <div className="swiftstore-logo-copy">
          <img
                src="/swiftstore-logo copy.png"
                alt="SwiftStore Logo"
                className="swiftstore-logo-copy"
                />
        </div>
      </div>

      <div className="login-right">
    <h1 className="brand">SwiftStore</h1>

    <form className="login-form" onSubmit={handleLogin}>
      <h2>Log in</h2>

      <input
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <div className="login-options">
        <label>
          <input type="checkbox" /> Remember me
        </label>
        <a href="#">Forgot password?</a>
      </div>

      <button type="submit" className="btn-login">Log in</button>

      <div className="divider">or</div>

      <button
        type="button"
        className="btn-signup"
        onClick={() => (window.location.href = "/signup")}
      >
        Sign up
      </button>
    </form>
</div>

    </div>
  );
};

export default Login;
