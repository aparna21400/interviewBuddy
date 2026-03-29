import React, { useState } from 'react';
import { Search, Filter, RefreshCcw, MessageSquare, Zap, Clock, Users } from "lucide-react";

const Matches = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilters, setSelectedFilters] = useState(["All"]);

  const peers = [
    { id: 1, name: "Alex Chen", role: "Software Engineer Intern @ Google", school: "MIT", match: "95%", skills: ["DSA", "System Design", "Python"], available: "Weekdays 5-8 PM PST" },
    { id: 2, name: "Priya Sharma", role: "CS Senior @ Stanford", school: "Stanford University", match: "88%", skills: ["Frontend", "React", "Behavioral"], available: "Weekends 10 AM - 2 PM PST" },
    { id: 3, name: "Jordan Lee", role: "Backend Developer @ Meta", school: "UC Berkeley", match: "82%", skills: ["Backend", "Node.js", "System Design"], available: "Mon, Wed, Fri evenings" },
  ];

  const toggleFilter = (filter) => {
    if (filter === "All") return setSelectedFilters(["All"]);

    setSelectedFilters((prev) => {
      const withoutAll = prev.filter(f => f !== "All");
      const exists = withoutAll.includes(filter);

      let next = exists
        ? withoutAll.filter(f => f !== filter)
        : [...withoutAll, filter];

      return next.length === 0 ? ["All"] : next;
    });
  };

  const filteredPeers = peers.filter(peer => {
    const matchesSearch =
      peer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilters =
      selectedFilters.includes("All") ||
      selectedFilters.some(f => peer.skills.includes(f));

    return matchesSearch && matchesFilters;
  });

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className="p-3 bg-white/70 backdrop-blur-md rounded-2xl shadow border border-white/40">
            <Users className="text-teal-500" size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-teal-500 to-blue-500 bg-clip-text text-transparent">
              Find Your Match
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Connect with peers for mock interviews
            </p>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-5 py-2.5 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-sm font-semibold text-gray-600 shadow hover:shadow-md transition"
        >
          <RefreshCcw size={18} /> Refresh
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className="flex flex-col md:flex-row gap-4">

        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search peers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-sm outline-none text-gray-700"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="p-3 bg-white/70 rounded-xl border border-white/40">
            <Filter size={20} />
          </div>

          {["All", "DSA", "System Design", "Behavioral", "Frontend", "Backend"].map((tab) => {
            const isActive = selectedFilters.includes(tab);

            return (
              <button
                key={tab}
                onClick={() => toggleFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap
                  ${isActive
                    ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow"
                    : "bg-white/70 text-gray-500 border border-white/40 hover:bg-white"
                  }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MATCHES */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Zap size={18} className="text-teal-500" />
          <h3 className="font-semibold text-gray-800">
            Top Suggested Matches
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredPeers.length > 0 ? (
            filteredPeers.map((peer) => (
              <div
                key={peer.id}
                className="bg-white/70 backdrop-blur-md p-6 rounded-2xl border border-white/40 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-gray-800">
                      {peer.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {peer.role}
                    </p>
                    <p className="text-xs text-teal-500 font-semibold mt-1">
                      {peer.school}
                    </p>
                  </div>

                  <span className="text-lg font-bold text-teal-500">
                    {peer.match}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {peer.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-lg text-xs bg-[#e6f6f4] text-teal-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="bg-[#f8fafb] p-3 rounded-xl mb-4">
                  <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                    <Clock size={14} />
                    Availability
                  </div>
                  <p className="text-sm text-gray-700">
                    {peer.available}
                  </p>
                </div>

                <button
                  onClick={() => alert(`Request sent to ${peer.name}!`)}
                  className="w-full py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90 transition"
                >
                  <MessageSquare size={16} className="inline mr-2" />
                  Request Interview
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-16 bg-white/70 rounded-2xl border border-dashed">
              <p className="text-gray-500">
                No matches found for "{searchTerm}"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Matches;