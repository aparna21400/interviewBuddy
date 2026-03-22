import React from 'react';
import AuthModal from '../components/AuthModal';
import { useNavigate } from 'react-router-dom';
<<<<<<< HEAD

const Login = () => {
  const navigate = useNavigate();
  // This renders the modal full-screen as its own page
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <AuthModal 
        isOpen={true} 
        onClose={() => navigate('/')} 
        type="login" 
=======
import ApiClient from "../utils/api.js";
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase.js';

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
  return (
    <div className="min-h-screen ">
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg text-sm">
          {error}
        </div>
      )}

      <AuthModal
        isOpen={true}
        onClose={() => navigate('/')}
        type="login"
        email={email}
        password={password}
        loading={loading}
        onEmailChange={(e) => setEmail(e.target.value)}
        onPasswordChange={(e) => setPassword(e.target.value)}
        onSubmit={handleLogin}
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
      />
    </div>
  );
};

export default Login;