import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";

// Firebase config 
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCzXysrXaTtk09oh4RkKaR6YDUWudOmKwE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "interviewbuddy-6078e.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "interviewbuddy-6078e",
};

const firebaseApp = initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);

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
      let token;

      if (isLogin) {
        // Login with Firebase
        const userCredential = await signInWithEmailAndPassword(
          firebaseAuth,
          form.email,
          form.password
        );
        token = await userCredential.user.getIdToken();
        console.log("FIREBASE TOKEN:", token);
        // Call backend login
        await login(token);
      } else {
        // Register with Firebase
        const userCredential = await createUserWithEmailAndPassword(
          firebaseAuth,
          form.email,
          form.password
        );
        token = await userCredential.user.getIdToken();

        // Call backend register
        await register(form.email, form.displayName, token);
      }

      // Success - close modal and redirect
      closeModal();
      // Redirect to dashboard after successful auth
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

        {/* Close Button */}
        <button
          onClick={closeModal}
          disabled={loading}
          className="absolute top-3 right-3 text-gray-400 hover:text-white text-lg disabled:opacity-50"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-center mb-4 text-white">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm text-center mb-3 bg-red-500/10 p-3 rounded">
            {error}
          </p>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Display Name (Register only) */}
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              required
              value={form.displayName}
              onChange={(e) =>
                setForm({ ...form, displayName: e.target.value })
              }
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
              disabled={loading}
            />
          )}

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
            disabled={loading}
          />

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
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

          {/* Confirm Password (Signup only) */}
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              required
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
              disabled={loading}
            />
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 disabled:cursor-not-allowed transition-all py-2 rounded-md font-semibold text-white"
          >
            {loading ? "Processing..." : isLogin ? "Login" : "Register"}
          </button>
        </form>

        {/* Switch Mode */}
        <p className="text-center text-sm text-gray-400 mt-4">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span
            onClick={() => !loading && switchMode(isLogin ? "register" : "login")}
            className="ml-2 text-purple-400 cursor-pointer hover:underline disabled:opacity-50"
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );


  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">

      <div className="relative w-full max-w-sm bg-zinc-900 rounded-xl p-6 shadow-[0_0_35px_rgba(168,85,247,0.35)] border border-white/10">

        {/* Close Button */}
        <button
          onClick={closeModal}
          className="absolute top-3 right-3 text-gray-400 hover:text-white text-lg"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-center mb-4">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm text-center mb-3">{error}</p>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-sm text-gray-400 cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          {/* Confirm Password (Signup only) */}
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              required
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              className="w-full px-4 py-2 rounded-md bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 transition-all py-2 rounded-md font-semibold"
          >
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        {/* Switch Mode */}
        <p className="text-center text-sm text-gray-400 mt-4">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span
            onClick={() =>
              switchMode(isLogin ? "signup" : "login")
            }
            className="ml-2 text-purple-400 cursor-pointer hover:underline"
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>

      </div>
    </div>
  );
}
