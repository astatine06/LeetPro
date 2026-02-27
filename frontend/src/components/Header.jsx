import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./Header.css";

export default function Header({ darkMode, setDarkMode, username, onLogout }) {
  const [showProfile, setShowProfile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const closeSidebarOnClickOutside = (e) => {
    if (sidebarRef.current && !sidebarRef.current.contains(e.target) && !e.target.closest('.hamburger-container')) {
      setIsSidebarOpen(false);
    }
  };

  const closeProfileOnClickOutside = (e) => {
    if (!e.target.closest('.profile-button') && !e.target.closest('.profile-menu')) {
      setShowProfile(false);
    }
  };

  useEffect(() => {
    document.addEventListener('click', closeSidebarOnClickOutside);
    document.addEventListener('click', closeProfileOnClickOutside);
    return () => {
      document.removeEventListener('click', closeSidebarOnClickOutside);
      document.removeEventListener('click', closeProfileOnClickOutside);
    };
  }, []);

  return (
    <>
      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`} ref={sidebarRef}>
        <div className="sidebar-content">
          <ul>
            <li>Striver's A2Z</li>
            <li>Striver's SDE</li>
            <li>Love Babbar 450</li>
          </ul>
        </div>
      </div>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="sidebar-overlay"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <header className="header glass-panel">
        <div className="left">
          <button className="icon-button hamburger-container" onClick={toggleSidebar} aria-label="Toggle Sidebar">
            <div className={`hamburger ${isSidebarOpen ? 'open' : ''}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                {isSidebarOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </div>
          </button>
          <div className="logo">LeetPro</div>
        </div>

        <div className="right">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.1 }}
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={darkMode ? "moon" : "sun"}
                initial={{ y: 20, opacity: 0, rotate: -90 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -20, opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}
                src={darkMode ? "/moon.svg" : "/sun.svg"}
                alt=""
                width="24"
                height="24"
              />
            </AnimatePresence>
          </motion.button>

          <button
            className="icon-button profile-button"
            onClick={() => setShowProfile(!showProfile)}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
            </svg>
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="profile-card profile-menu glass-panel"
              >
                <p><strong>{username || "User"}</strong></p>
                <button className="logout-btn" onClick={() => {
                  setShowProfile(false);
                  onLogout();
                }}>Logout</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
