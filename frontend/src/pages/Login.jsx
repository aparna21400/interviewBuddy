import React from 'react';
import AuthModal from '../layout/AuthModal.jsx';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import ApiClient from "../components/lib/api.js";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../components/lib/Firebase.js";
const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (emailVal, passWordVal) => {
    setError("");
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        emailVal || email,
        passWordVal || password
      );
      const idToken = await userCredential.user.getIdToken();

      const res = await ApiClient.login(idToken);
      ApiClient.setToken(res.token);
      navigate("/dashboard");
    } catch (err) {
      const msg =
        err.code === "auth/user-not-found" ? "No account found with this email." :
          err.code === "auth/wrong-password" ? "Incorrect password." :
            err.code === "auth/invalid-email" ? "Invalid email address." :
              err.code === "auth/too-many-requests" ? "Too many attempts. Try again later." :
                err.message || "Login failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };
  console.log("Login Render");
console.log({
  email,
  password,
  handleLogin,
});
  return (
    <div className="min-h-screen ">
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg text-sm">
          {error}
        </div>
      )}

      <AuthModal
        isOpen={true}
        closeModal={() => navigate("/")}
        type="login"
        email={email}
        password={password}
        error={error}
        loading={loading}
        onEmailChange={(e) => setEmail(e.target.value)}
        onPasswordChange={(e) => setPassword(e.target.value)}
        onSubmit={handleLogin}
      />
    </div>
  );
};

export default Login;