import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCzXysrXaTtk09oh4RkKaR6YDUWudOmKwE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "interviewbuddy-6078e.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "interviewbuddy-6078e",
};

const firebaseApp = initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      verifyAuthToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  const verifyAuthToken = async (token) => {
    try {
      setLoading(true);
      api.setToken(token);
      const response = await api.verifyToken(token);
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('Token verification failed:', err);
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, displayName, password) => {
    try {
      setError(null);
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      const token = await userCredential.user.getIdToken();
      const response = await api.register(email, displayName, token);
      if (response.success) {
        api.setToken(token);
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const token = await userCredential.user.getIdToken();
      const response = await api.login(token);
      if (response.success) {
        api.setToken(token);
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    api.clearToken();
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
  };

  const updateProfile = async (name) => {
    try {
      setError(null);
      const response = await api.updateProfile(name);
      if (response.success) {
        setUser(prev => ({ ...prev, name }));
        return response;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, error, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};