import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { auth } from '../firebase'; 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut 
} from 'firebase/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);


  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          await verifyAuthToken(token);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        api.clearToken();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

 
  const verifyAuthToken = async (token) => {
    try {
      setLoading(true);
      api.setToken(token);
      const response = await api.verifyToken(token);
      
      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        setError(null);
        return response;
      }
    } catch (err) {
      console.error('Token verification failed:', err.message);
      api.clearToken();
      setIsAuthenticated(false);
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, displayName, password) => {
    try {
      setError(null);
      setLoading(true);

      // Create Firebase account
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        email, 
        password
      );

      // Get Firebase ID token
      const token = await userCredential.user.getIdToken();

      // Register with backend
      const response = await api.register(email, displayName, token);

      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        setError(null);
        return response;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Registration error';
      setError(errorMessage);
      setIsAuthenticated(false);
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };


  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      // Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        email, 
        password
      );

      // Get Firebase ID token
      const token = await userCredential.user.getIdToken();

      // Authenticate with backend
      const response = await api.login(token);

      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        setError(null);
        return response;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Login error';
      setError(errorMessage);
      setIsAuthenticated(false);
      setUser(null);
      api.clearToken();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout user from both Firebase and backend
   */
  const logout = async () => {
    try {
      setError(null);
      setLoading(true);

      // Call backend logout endpoint (optional - for token revocation)
      try {
        await api.logout();
      } catch (err) {
        console.warn('Backend logout failed:', err.message);
        // Continue with client-side logout even if backend fails
      }

      // Sign out from Firebase
      await firebaseSignOut(auth);

      // Clear local state
      api.clearToken();
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
      setError(err.message);
      // Still clear local state even if logout fails
      api.clearToken();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (displayName) => {
    try {
      setError(null);
      const response = await api.updateProfile(displayName);

      if (response.success && response.user) {
        setUser(response.user);
        return response;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Profile update error';
      setError(errorMessage);
      throw err;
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
    updateProfile,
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
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

