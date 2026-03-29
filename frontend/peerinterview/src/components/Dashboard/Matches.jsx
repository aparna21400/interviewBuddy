import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCcw, MessageSquare, Calendar, Zap, Clock, Users } from "lucide-react";
import api from '../../utils/api';

const Matches = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilters, setSelectedFilters] = useState(["All"]);
  const [peers, setPeers] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // FIX: added availableTime modal state — backend requires it, was missing entirely
  const [showModal, setShowModal] = useState(false);
  const [selectedPeer, setSelectedPeer] = useState(null);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [availableTime, setAvailableTime] = useState('');
  const [topic, setTopic] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [peersRes, skillsRes] = await Promise.all([
          api.getAvailablePeers(),
          api.request('/skills', { method: 'GET' })
        ]);
        if (peersRes.success) {
          setPeers(peersRes.peers);
        }
        if (skillsRes.success) {
          setAllSkills(skillsRes.skills);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  // FIX: was calling api.requestInterview(null, ...) — peerId was null always
  // FIX: topic was hardcoded 'beginner', availableTime was never sent — backend requires both
  // Now opens a modal to collect peerId, skillId, topic, availableTime before sending
  const handleRequestInterview = (peer) => {
    setSelectedPeer(peer);

    // Pre-select first matching skill if available
    const skillNames = (peer.skills || '').split(', ');
    const firstSkill = allSkills.find(s => s.name === skillNames[0]);
    setSelectedSkillId(firstSkill ? firstSkill.id : '');
    setTopic('');
    setAvailableTime('');
    setShowModal(true);
  };

  const handleSubmitRequest = async () => {
    // FIX: validate all required fields before sending — backend returns 400 if any missing
    if (!selectedSkillId || !topic || !availableTime) {
      alert('Please fill all fields');
      return;
    }

    // FIX: availableTime must be future — backend validates this
    if (new Date(availableTime) <= new Date()) {
      alert('Please select a future date and time');
      return;
    }

    setRequestLoading(true);
    try {
      // FIX: now sending peerId = selectedPeer.id (was null before)
      // FIX: sending skillId, topic, availableTime as required by backend
      const res = await api.requestInterview(selectedPeer.id, selectedSkillId, topic, availableTime);
      if (res.success) {
        alert('Interview request sent successfully!');
        setShowModal(false);
      }
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Failed to send request');
    } finally {
      setRequestLoading(false);
    }
  };

  const filteredPeers = peers.filter(peer => {
    const skillList = (peer.skills || '').split(', ');
    const matchesSearch = peer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skillList.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilters = selectedFilters.includes("All") ||
      selectedFilters.some(f => skillList.includes(f));

    return matchesSearch && matchesFilters;
  });

  if (loading) return <div className="max-w-7xl mx-auto p-8">Loading...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-8 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
            <Users className="text-[#2cc6b3]" size={28} />
          </div>
          <div className="flex-1">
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

      {/* Search & Multi-Select Filter Tabs */}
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
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${isActive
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
            filteredPeers.map((peer) => {
              const skillList = (peer.skills || '').split(', ');
              return (
                <div key={peer.id} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden">
                  <div className="absolute top-6 right-6 text-right">
                    <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest block mb-1">Rating</span>
                    <span className="text-2xl font-black text-[#2cc6b3]">{peer.rating}</span>
                  </div>

                  <div className="mb-6 pt-2 pr-14">
                    <h4 className="font-bold text-gray-800 text-lg leading-tight">{peer.name}</h4>
                    <p className="text-xs text-gray-400 font-medium mt-1 leading-tight">{peer.email}</p>
                    <p className="text-[10px] text-[#2cc6b3] font-bold mt-1 uppercase tracking-tighter">{peer.college || 'N/A'}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {skillList.map((skill, i) => (
                      <span key={i} className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-tight ${i === 0 ? "bg-[#e6f6f4] text-[#2cc6b3]" : "bg-[#f8fafb] text-gray-500"}`}>
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="bg-[#f8fafb] rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <Clock size={14} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Availability</span>
                    </div>
                    <p className="text-[11px] text-gray-600 font-bold pl-6">Available</p>
                  </div>

                  {/* FIX: matchScore from backend auto-matching shown here */}
                  {peer.matchScore !== undefined && (
                    <div className="mb-4 px-1">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Match Score </span>
                      <span className="text-[11px] text-[#2cc6b3] font-black">{peer.matchScore}</span>
                    </div>
                  )}

                  <button
                    onClick={() => handleRequestInterview(peer)}
                    className="w-full bg-[#2cc6b3] hover:bg-[#25a898] text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-[#2cc6b3]/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <MessageSquare size={18} /> Request Interview
                  </button>
                </div>
              );
            })
          ) : (
            <div className="col-span-3 py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200">
              <p className="text-gray-400 font-medium">No matches found for "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>

      {/* FIX: Modal to collect skillId, topic, availableTime before sending request */}
      {showModal && selectedPeer && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Request Interview</h3>
            <p className="text-sm text-gray-400 mb-6">with {selectedPeer.name}</p>

            {/* Skill Select */}
            <div className="mb-4">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Skill</label>
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#f8fafb] text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20"
              >
                <option value="">Select a skill</option>
                {allSkills.map(skill => (
                  <option key={skill.id} value={skill.id}>{skill.name}</option>
                ))}
              </select>
            </div>

            {/* Topic */}
            <div className="mb-4">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Topic</label>
              <input
                type="text"
                placeholder="e.g. Arrays, System Design basics..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#f8fafb] text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20"
              />
            </div>

            {/* Available Time */}
            <div className="mb-6">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Preferred Time</label>
              <input
                type="datetime-local"
                value={availableTime}
                onChange={(e) => setAvailableTime(e.target.value)}
                min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                className="w-full px-4 py-3 rounded-2xl bg-[#f8fafb] text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3.5 rounded-2xl border border-gray-100 text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={requestLoading}
                className="flex-1 py-3.5 rounded-2xl bg-[#2cc6b3] text-white text-sm font-bold shadow-lg shadow-[#2cc6b3]/20 hover:bg-[#25a898] transition-all disabled:opacity-60"
              >
                {requestLoading ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Matches;