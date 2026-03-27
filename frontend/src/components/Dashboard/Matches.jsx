import React, { useState } from 'react';
import { Search, Filter, RefreshCcw, MessageSquare, Calendar, Zap, Clock, Users } from "lucide-react";

const Matches = () => {
  const [searchTerm, setSearchTerm] = useState("");
  
  // 1. Array state to handle multiple selected filters
  const [selectedFilters, setSelectedFilters] = useState(["All"]);

  const peers = [
    { id: 1, name: "Alex Chen", role: "Software Engineer Intern @ Google", school: "MIT", match: "95%", skills: ["DSA", "System Design", "Python"], available: "Weekdays 5-8 PM PST" },
    { id: 2, name: "Priya Sharma", role: "CS Senior @ Stanford", school: "Stanford University", match: "88%", skills: ["Frontend", "React", "Behavioral"], available: "Weekends 10 AM - 2 PM PST" },
    { id: 3, name: "Jordan Lee", role: "Backend Developer @ Meta", school: "UC Berkeley", match: "82%", skills: ["Backend", "Node.js", "System Design"], available: "Mon, Wed, Fri evenings" },
  ];

  // 2. Logic to toggle individual filters
  const toggleFilter = (filter) => {
    if (filter === "All") {
      setSelectedFilters(["All"]);
      return;
    }

    setSelectedFilters((prev) => {
      const withoutAll = prev.filter(f => f !== "All");
      const isAlreadySelected = withoutAll.includes(filter);
      
      let next;
      if (isAlreadySelected) {
        next = withoutAll.filter(f => f !== filter);
      } else {
        next = [...withoutAll, filter];
      }

      // Default back to "All" if no filters are left
      return next.length === 0 ? ["All"] : next;
    });
  };

  // 3. Updated Filtering Logic for multi-select and search
  const filteredPeers = peers.filter(peer => {
    const matchesSearch = peer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          peer.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          peer.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilters = selectedFilters.includes("All") || 
                           selectedFilters.some(f => peer.skills.includes(f));
    
    return matchesSearch && matchesFilters;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
            <Users className="text-[#2cc6b3]" size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Find Your Match</h2>
            <p className="text-gray-400 text-sm mt-1">Connect with peers for mock interviews</p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-600 shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <RefreshCcw size={18} className="text-gray-400" /> Refresh Matches
        </button>
      </div>

      {/* 4. Search & Multi-Select Filter Tabs */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, skill, or college..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border-0 rounded-[20px] shadow-sm focus:ring-2 focus:ring-[#2cc6b3]/20 text-sm outline-none text-gray-600 font-medium placeholder:text-gray-300 placeholder:font-normal tracking-tight"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="p-3 bg-white rounded-xl text-gray-400 border border-gray-50 shadow-sm">
             <Filter size={20} />
          </div>
          {["All", "DSA", "System Design", "Behavioral", "Frontend", "Backend"].map((tab) => {
            const isActive = selectedFilters.includes(tab);
            return (
              <button
                key={tab}
                onClick={() => toggleFilter(tab)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                  isActive 
                  ? "bg-[#2cc6b3] text-white border-[#2cc6b3] shadow-lg shadow-[#2cc6b3]/20" 
                  : "bg-white text-gray-400 border-gray-50 hover:bg-gray-50"
                }`}
              >
                {tab} {isActive && tab !== "All" && "✕"}
              </button>
            );
          })}
        </div>
      </div>

      
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Zap size={18} className="text-[#2cc6b3] fill-[#2cc6b3]" />
          <h3 className="font-bold text-gray-800 text-lg">Top Suggested Matches</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredPeers.length > 0 ? (
            filteredPeers.map((peer) => (
              <div key={peer.id} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden">
                <div className="absolute top-6 right-6 text-right">
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest block mb-1">Match</span>
                  <span className="text-2xl font-black text-[#2cc6b3]">{peer.match}</span>
                </div>

                <div className="mb-6 pt-2 pr-14">
                  <h4 className="font-bold text-gray-800 text-lg leading-tight">{peer.name}</h4>
                  <p className="text-xs text-gray-400 font-medium mt-1 leading-tight">{peer.role}</p>
                  <p className="text-[10px] text-[#2cc6b3] font-bold mt-1 uppercase tracking-tighter">{peer.school}</p>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {peer.skills.map((skill, i) => (
                    <span key={i} className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-tight ${
                      i === 0 ? "bg-[#e6f6f4] text-[#2cc6b3]" : "bg-[#f8fafb] text-gray-500"
                    }`}>
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="bg-[#f8fafb] rounded-2xl p-4 mb-6">
                   <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <Clock size={14} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Availability</span>
                   </div>
                   <p className="text-[11px] text-gray-600 font-bold pl-6">{peer.available}</p>
                </div>

                <button 
                  onClick={() => alert(`Request sent to ${peer.name}!`)}
                  className="w-full bg-[#2cc6b3] hover:bg-[#25a898] text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-[#2cc6b3]/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <MessageSquare size={18} /> Request Interview
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-3 py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200">
              <p className="text-gray-400 font-medium">No matches found for "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Matches;