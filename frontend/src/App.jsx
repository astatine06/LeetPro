import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import QuestionForm from './features/questions/QuestionForm';
import CodeViewer from './features/code-viewer/CodeViewer';
import Header from './components/Header';
import Footer from './components/Footer';
import Auth from './features/auth/Auth';
import './App.css';

function AnimatedRoutes() {
  const location = useLocation();
  const { token, login } = useAuth();
  const { darkMode } = useTheme();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {!token ? (
          <Route path="*" element={<Auth onAuthSuccess={login} darkMode={darkMode} />} />
        ) : (
          <>
            <Route path="/" element={<QuestionForm />} />
            <Route path="/question/:questionId" element={<CodeViewer />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </AnimatePresence>
  );
}

function AppContent() {
  const { token, username, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className={`app-container ${darkMode ? 'dark-mode' : ''}`}>
      {token && (
        <Header
          darkMode={darkMode}
          setDarkMode={toggleTheme}
          username={username}
          onLogout={logout}
        />
      )}

      <main className="app-content">
        <AnimatedRoutes />
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;