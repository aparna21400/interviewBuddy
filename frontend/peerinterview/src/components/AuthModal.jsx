import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal({ mode, closeModal, switchMode }) {
  if (!mode) return null;

  const isLogin = mode === "login";
  const { login, register } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    displayName: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("All fields are required");
      return;
    }
    if (!isLogin && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!isLogin && !form.displayName) {
      setError("Display name is required");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form.email, form.displayName, form.password);
      }
      closeModal();
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
      <div className="relative w-full max-w-sm bg-zinc-900 rounded-xl p-6 shadow-[0_0_35px_rgba(168,85,247,0.35)] border border-white/10">

        <button
          onClick={closeModal}
          disabled={loading}
          className="absolute top-3 right-3 text-gray-400 hover:text-white text-lg disabled:opacity-50"
        >✕</button>

        <h2 className="text-2xl font-bold text-center mb-4 text-white">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>

        {error && (
          <p className="text-red-500 text-sm text-center mb-3 bg-red-500/10 p-3 rounded">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
              disabled={loading}
            />
          )}

          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
            disabled={loading}
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
              disabled={loading}
            />
            <span
              onClick={() => !loading && setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-sm text-gray-400 cursor-pointer hover:text-gray-300"
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
              disabled={loading}
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 disabled:cursor-not-allowed transition-all py-2 rounded-md font-semibold text-white"
          >
            {loading ? "Processing..." : isLogin ? "Login" : "Register"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-4">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span
            onClick={() => !loading && switchMode(isLogin ? "register" : "login")}
            className="ml-2 text-purple-400 cursor-pointer hover:underline"
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
}