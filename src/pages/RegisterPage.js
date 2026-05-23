// src/pages/RegisterPage.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 ${isDark ? "bg-dark-input border-dark-border text-white placeholder-gray-500" : "bg-light-input border-light-border text-gray-900"}`;
  const labelClass = `block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`;

  return (
    <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-dark-bg" : "bg-light-bg"}`}>
      <div className={`w-full max-w-md p-8 rounded-2xl shadow-2xl ${isDark ? "bg-dark-sidebar" : "bg-white"}`}>
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">💬</span>
            </div>
            <h1 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>ChatApp</h1>
          </div>
          <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>Create your account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Full Name</label>
            <input name="name" type="text" value={form.name} onChange={handleChange} className={inputClass} placeholder="John Doe" required />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="you@example.com" required />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} className={inputClass} placeholder="Min 6 characters" required />
          </div>
          <div>
            <label className={labelClass}>Confirm Password</label>
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} className={inputClass} placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className={`mt-6 text-center text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Already have an account?{" "}
          <Link to="/login" className="text-primary-500 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
