import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const AuthModal = ({ isOpen, type, closeModal }) => {
  const [activeTab, setActiveTab] = useState(type);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();  
  const navigate = useNavigate();

  useEffect(() => { setActiveTab(type); setError(""); }, [type]);

  if (!isOpen) return null;

  const getErrorMessage = (msg) => {
    if (msg.includes("user-not-found"))       return "No account found with this email.";
    if (msg.includes("wrong-password"))       return "Incorrect password.";
    if (msg.includes("invalid-credential"))   return "Invalid email or password.";
    if (msg.includes("email-already-in-use")) return "An account with this email already exists.";
    if (msg.includes("weak-password"))        return "Password must be at least 6 characters.";
    if (msg.includes("too-many-requests"))    return "Too many attempts. Try again later.";
    return "Something went wrong. Please try again.";
  };

  const handleLogin = async () => {
    if (!email || !password) return setError("Please fill in all fields.");
    setError(""); setLoading(true);
    try {
      await login(email, password);   // ← AuthContext handles everything
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err.message));
    } finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!email || !password || !fullName) return setError("Please fill in all fields.");
    setError(""); setLoading(true);
    try {
      await register(email, fullName, password);  // ← AuthContext handles everything
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err.message));
    } finally { setLoading(false); }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-md p-6"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl animate-[fadeIn_0.3s_ease]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full border text-gray-500 hover:bg-red-100 hover:text-red-500 transition"
        >✕</button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          {activeTab === "login" ? "Welcome back" : "Create account"}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {activeTab === "login" ? "Sign in to continue your journey." : "Start your journey with us."}
        </p>

        {/* Tabs */}
        <div className="flex bg-gray-100 rounded-full p-1 mb-6">
          <button
            onClick={() => { setActiveTab("login"); setError(""); }}
            className={`flex-1 py-2 text-sm rounded-full transition ${activeTab === "login" ? "bg-white shadow text-sky-500" : "text-gray-500"}`}
          >Log In</button>
          <button
            onClick={() => { setActiveTab("register"); setError(""); }}
            className={`flex-1 py-2 text-sm rounded-full transition ${activeTab === "register" ? "bg-white shadow text-sky-500" : "text-gray-500"}`}
          >Sign Up</button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
            {error}
          </div>
        )}

        {/* LOGIN FORM */}
        {activeTab === "login" ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-700">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 p-3 rounded-lg border bg-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="w-full mt-1 p-3 rounded-lg border bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <p className="text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <span onClick={() => setActiveTab("register")} className="text-sky-500 cursor-pointer">
                Sign up free
              </span>
            </p>
          </div>
        ) : (
          /* REGISTER FORM */
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full mt-1 p-3 rounded-lg border bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 p-3 rounded-lg border bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                className="w-full mt-1 p-3 rounded-lg border bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full py-3 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
            <p className="text-center text-sm text-gray-500">
              Already have an account?{" "}
              <span onClick={() => setActiveTab("login")} className="text-sky-500 cursor-pointer">
                Log in
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;