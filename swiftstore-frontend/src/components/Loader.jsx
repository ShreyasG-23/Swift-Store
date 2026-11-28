import React from "react";
import "../styles/Loader.css";

const Loader = ({ text = "Connecting to campus hub..." }) => (
  <div className="loader-super-wrapper">
    <div className="loader-logo-ring">
      <img
        src="/swiftstore-logo.png"
        alt="SwiftStore Logo"
        className="loader-inner-logo"
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      <div className="loader-orbit-ring"></div>
    </div>
    <p className="loader-status-text">{text}</p>
  </div>
);

export default Loader;
