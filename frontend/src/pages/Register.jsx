import React, { useState } from "react";
import AuthModal from "../layout/AuthModal";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../components/lib/Firebase";
import ApiClient from "../components/lib/api";

const Register = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      return setError("Please fill in all fields.");
    }

    setError("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(userCredential.user, {
        displayName: fullName,
      });

      const idToken = await userCredential.user.getIdToken();

      const res = await ApiClient.register({
        idToken,
        fullName,
      });

      ApiClient.setToken(res.token);

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <AuthModal
        isOpen={true}
        closeModal={() => navigate("/")}
        type="register"
        fullName={fullName}
        email={email}
        password={password}
        error={error}
        loading={loading}
        onFullNameChange={(e) => setFullName(e.target.value)}
        onEmailChange={(e) => setEmail(e.target.value)}
        onPasswordChange={(e) => setPassword(e.target.value)}
        onSubmit={handleRegister}
      />
    </div>
  );
};

export default Register;