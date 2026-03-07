import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCcw, MessageSquare, Calendar, Zap, Clock, Users } from "lucide-react";
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const Matches = () => {
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilters, setSelectedFilters] = useState(["All"]);
  const [peers, setPeers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch available peers on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchAvailablePeers();
    }
  }, [isAuthenticated]);

  const fetchAvailablePeers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.getAvailablePeers();

      if (response.success) {
        setPeers(response.peers);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

      return next.length === 0 ? ["All"] : next;
    });
  };

  const filteredPeers = peers.filter(peer => {
    const matchesSearch = peer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          peer.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilters = selectedFilters.includes("All");

    return matchesSearch && matchesFilters;
  });

  const handleCreateMatch = async (peerId) => {
    try {
      const response = await api.createMatchRequest(peerId, "Interview", "Flexible");
      if (response.success) {
        alert(`Match request sent to ${peers.find(p => p.id === peerId)?.name}`);
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (!isAuthenticated) {
    return <div className="text-center py-8">Please login to view matches</div>;
  }

  if (loading) {
    return <div className="text-center py-8">Loading available peers...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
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
          onClick={fetchAvailablePeers}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-600 shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCcw size={18} className={`text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh Matches
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#2cc6b3]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPeers.map((peer) => (
          <div key={peer.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#2cc6b3]/10">
                <img
                  src={`https://ui-avatars.com/api/?name=${peer.name}&background=2cc6b3&color=fff`}
                  alt={peer.name}
                  className="w-full h-full rounded-xl"
                />
              </div>
              <span className="px-2 py-1 bg-[#2cc6b3]/10 text-[#2cc6b3] text-xs font-bold rounded">New</span>
            </div>

            <h3 className="font-bold text-gray-800 mb-1">{peer.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{peer.email}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar size={16} className="text-[#2cc6b3]" />
                {peer.availability || "Flexible"}
              </div>
            </div>

            <button
              onClick={() => handleCreateMatch(peer.id)}
              className="w-full bg-[#2cc6b3] text-white py-2 rounded-lg font-semibold hover:bg-[#24b4a2] transition-all"
            >
              Connect
            </button>
          </div>
        ))}
      </div>

      {filteredPeers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No peers found</p>
        </div>
      )}
    </div>
  );
};

export default Matches;

 