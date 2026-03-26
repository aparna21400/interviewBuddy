import React, { useState } from 'react';
import { Search } from "lucide-react";

const Topbar = ({ user }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">

      <div>
        <h1 className="text-2xl font-bold text-gray-800">PeerInterview</h1>

        <p className="text-sm text-gray-500">
          Welcome back, {user?.name || "User"}!
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />

          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search interviews..."
            className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-lg text-sm w-64 outline-none"
          />
        </div>

        <button
          className="bg-[#2cc6b3] hover:bg-[#25a898] text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2"
        >
          <span className="text-xl">+</span> Start New Interview
        </button>

      </div>
    </header>
  );
};

export default Topbar;
