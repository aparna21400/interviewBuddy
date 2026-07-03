import React, { useState } from "react";
import { Search } from "lucide-react";
import { auth } from "../components/lib/Firebase";
import { useAuth } from "../context/AuthContext";

const Topbar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth(); // ✅ use existing user

  const handleLogout = async () => {
    try {
      await auth.signOut();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    console.log("Searching for:", e.target.value);
  };

  return (
    <header className="h-20 flex items-center justify-between px-8 sticky top-0 z-10 bg-white/70
backdrop-blur-xl
border-b border-white/50">
      <div>
        <h1 className="text-2xl font-bold text-sky-800">PeerInterview</h1>
        <h1 className="text-lg font-bold text-slate-800">
          Welcome back, {user?.displayName || user?.name || "User"}!
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300"
            size={18}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search interviews..."
            className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-lg text-sm w-64 outline-none 
              focus:ring-2 focus:ring-[#2cc6b3]/20 text-gray-700"
          />
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors active:scale-95"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;