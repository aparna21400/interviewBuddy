import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../components/lib/api';
import { auth } from '../components/lib/Firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setLoading(true);

        if (!currentUser) {
          setUser(null);
          setIsAuthenticated(false);
          api.clearToken();
          return;
        }

        const token = await currentUser.getIdToken(true);
        api.setToken(token);

        const response = await api.verifyToken(token);

        if (response?.success && response?.user) {
          setUser(response.user);
          setIsAuthenticated(true);
        } else {
          setUser(currentUser);
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error("Verification failed:", err);

        if (auth.currentUser) {
          setUser(auth.currentUser);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
          api.clearToken();
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const register = async (email, displayName, password) => {
    try {
      setError(null);
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken(true);

      api.setToken(token);

      const response = await api.register(email, displayName, token);

      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      }

      throw new Error(response.message || 'Registration failed');
    } catch (err) {
      setError(err.message || 'Registration error');
      setUser(null);
      setIsAuthenticated(false);
      api.clearToken();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken(true);

      api.setToken(token);

      const response = await api.login(token);

      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      }

      throw new Error(response.message || 'Login failed');
    } catch (err) {
      setError(err.message || 'Login error');
      setUser(null);
      setIsAuthenticated(false);
      api.clearToken();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      try {
        await api.logout();
      } catch {}
      await firebaseSignOut(auth);
      api.clearToken();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    error,
    register,
    login,
    logout,
    clearError: () => setError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};