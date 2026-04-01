import React, { useState, useEffect } from 'react';
import { Search, Bell, Sun } from "lucide-react";
import { auth } from '../components/lib/Firebase';
import api from '../components/lib/api';

const Topbar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [user, setUser] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      console.log("firebaseUser:", firebaseUser);
      if (firebaseUser) {
        try {
          const data = await api.request('/auth/login', { method: 'POST' });
          console.log("API data:", data);

          if (data.success) {
            setUser(data.user);
            console.log("data.user:", data.user);

          }
        } catch (error) {
          console.error('Login error:', error);
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      // The auth state change will be handled by the useEffect
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // You can console.log here to see it working:
    console.log("Searching for:", e.target.value);
  };

  return (
    <header className="h-20 bg-gray flex items-center justify-between px-8 sticky top-0 z-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">PeerInterview</h1>
        <p className="text-sm text-gray-500">Welcome back, {user?.displayName || user?.name || 'User'}!</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search interviews..."
            className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-lg text-sm w-64 transition-all outline-none 
               focus:ring-2 focus:ring-[#2cc6b3]/20 
               text-gray-700 font-medium 
               placeholder:text-gray-300 placeholder:font-normal"
          />
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 sm:w-auto rounded-xl font-medium flex items-center gap-2 transition-colors active:scale-95"
        >
          <span className="text-xl" /> Logout
        </button>
      </div>
    </header>
  );
};


export default Topbar;