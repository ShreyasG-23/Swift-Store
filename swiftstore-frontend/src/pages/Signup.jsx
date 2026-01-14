import React, { useState } from "react";
import "../styles/Signup.css";
import axios from "axios";

const Signup = () => {
  const [user, setUser] = useState({ name: "", email: "", password: "", role: "USER" });
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = { ...user, role: isAdmin ? "ADMIN" : "USER" };

      const response = await axios.post("http://localhost:8080/api/auth/signup", dataToSend);
      console.log(response.data);
      setSuccess("Account created successfully! Redirecting...");
      setError("");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } catch (err) {
      console.error(err);
      setError("Signup failed. Try again!");
      setSuccess("");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-left">
        <h1 className="brand">SwiftStore</h1>

        <form className="signup-form" onSubmit={handleSignup}>
          <h2>Create Account</h2>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={user.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={user.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={user.password}
            onChange={handleChange}
            required
          />

          <label className="role-toggle">
            <input
              type="checkbox"
              checked={isAdmin}
              onChange={() => setIsAdmin(!isAdmin)}
            />
            Sign up as Shopkeeper
          </label>

          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}

          <button type="submit" className="btn-signup">Sign up</button>

          <div className="divider">or</div>

          <button
            type="button"
            className="btn-login"
            onClick={() => (window.location.href = "/login")}
          >
            Log in
          </button>
        </form>
      </div>

      <div className="signup-right">
        <div className="welcome-text">
          <h2>Welcome to SwiftStore!</h2>
          <p>Your digital store for smart campus shopping.</p>
        </div>
        <div className="swiftstore-logo-copy">
          <img
                src="/swiftstore-logo copy.png"
                alt="SwiftStore Logo"
                className="swiftstore-logo-copy"
                />
        </div>
      </div>
    </div>
  );
};

export default Signup;
