import React from "react";
import { useTheme } from "../context/ThemeContext";
import "./Footer.css";

const Footer = () => {
  const { darkMode } = useTheme();
  return (
    <footer className={`footer ${darkMode ? "dark" : ""} glass-panel`}>
      <div className="footer-container">
        <div className="footer-section">
          <h4>LeetPro</h4>
          <p>Master your coding interviews with precision and focus.</p>
        </div>
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="https://leetcode.com" target="_blank" rel="noreferrer">LeetCode</a></li>
            <li><a href="#">Dashboard</a></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Support</h4>
          <ul>
            <li><a href="#">Documentation</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} LeetPro. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
