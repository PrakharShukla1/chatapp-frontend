// src/pages/LoginPage.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-dark-bg" : "bg-light-bg"}`}>
      <div className={`w-full max-w-md p-8 rounded-2xl shadow-2xl ${isDark ? "bg-dark-sidebar" : "bg-white"}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">💬</span>
              </div>
              <h1 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>ChatApp</h1>
            </div>
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>Sign in to continue</p>
          </div>
          <button onClick={toggleTheme} className={`p-2 rounded-lg ${isDark ? "bg-dark-input text-gray-300" : "bg-gray-100 text-gray-600"}`}>
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 ${isDark ? "bg-dark-input border-dark-border text-white placeholder-gray-500" : "bg-light-input border-light-border text-gray-900"}`}
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 ${isDark ? "bg-dark-input border-dark-border text-white placeholder-gray-500" : "bg-light-input border-light-border text-gray-900"}`}
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className={`mt-6 text-center text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Don't have an account?{" "}
          <Link to="/register" className="text-primary-500 hover:underline font-medium">Sign up</Link>
        </p>

        {/* Demo hint */}
        <div className={`mt-4 p-3 rounded-lg text-xs ${isDark ? "bg-dark-input text-gray-400" : "bg-gray-50 text-gray-500"}`}>
          <strong>Demo:</strong> alice@demo.com / password123
        </div>
      </div>
    </div>
  );
}
