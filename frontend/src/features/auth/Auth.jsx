import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import './Auth.css';

export default function Auth({ onAuthSuccess }) {
    const { darkMode } = useTheme();
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (!username.trim() || !password.trim()) {
            setError("Both username and password are required.");
            return;
        }

        setError('');
        setIsLoading(true);

        try {
            if (isLogin) {
                // Login Flow
                const formData = new URLSearchParams();
                formData.append('username', username);
                formData.append('password', password);

                const data = await api.post('/token', formData, {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });
                onAuthSuccess(data.access_token, data.username);
            } else {
                // Registration Flow
                await api.post('/register', { username, password });
                // If successful, switch to login and show success message
                setIsLogin(true);
                setError("Account created! Please login now.");
                // We don't call handleSubmit recursively to avoid state confusion
            }
        } catch (err) {
            // Handle specific backend error messages
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <motion.div
                className="auth-card glass-panel"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
            >
                <h2 className="text-gradient">{isLogin ? 'Welcome Back' : 'Join LeetPro'}</h2>
                <p className="auth-subtitle">
                    {isLogin ? 'Login to continue your streak' : 'Start tracking your progress today'}
                </p>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            className="auth-error"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <span>⚠️</span> {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g. jdoe123"
                            autoComplete="username"
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            autoComplete={isLogin ? "current-password" : "new-password"}
                        />
                    </div>
                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Wait a moment...' : (isLogin ? 'Login' : 'Create Account')}
                    </button>
                </form>

                <div className="auth-toggle">
                    {isLogin ? "Don't have an account?" : "Already a member?"}
                    <button className="toggle-btn" onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}>
                        {isLogin ? 'Register now' : 'Log in instead'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
