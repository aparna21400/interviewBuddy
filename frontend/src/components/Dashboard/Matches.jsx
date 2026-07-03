import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCcw, MessageSquare, Zap, Clock, Users, X, ChevronDown } from "lucide-react";
import api from '../lib/api';
import { useNavigate } from "react-router-dom";


const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const Matches = () => {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilters, setSelectedFilters] = useState(["All"]);
  const [peers, setPeers] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [selectedPeer, setSelectedPeer] = useState(null);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [availableTime, setAvailableTime] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [mySkills, setMySkills] = useState([]);
  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [showModal]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [peersRes, skillsRes, mySkillsRes] = await Promise.all([
          api.getAvailablePeers(),
          api.request('/skills', { method: 'GET' }),
          api.request('/skills/user', { method: 'GET' })
        ]);

        if (mySkillsRes.success) {
          setMySkills(mySkillsRes.skills || []);
        }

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
      const withoutAll = prev.filter((f) => f !== "All");
      const isAlreadySelected = withoutAll.includes(filter);

      let next;
      if (isAlreadySelected) {
        next = withoutAll.filter((f) => f !== filter);
      } else {
        next = [...withoutAll, filter];
      }

      return next.length === 0 ? ["All"] : next;
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPeer(null);
    setSelectedSkillId('');
    setAvailableTime('');
    setProficiencyLevel('');
    setRequestLoading(false);
  };

  const handleRequestInterview = (peer) => {
    setSelectedPeer(peer); // only for suggestion context

    const peerSkillNames = peer.skills
      ? peer.skills.split(', ').filter(Boolean)
      : [];

    const suggestedSkill = allSkills.find((s) => peerSkillNames.includes(s.name));

    setSelectedSkillId(suggestedSkill ? String(suggestedSkill.id) : '');
    setAvailableTime('');
    setProficiencyLevel('');
    setShowModal(true);
  };

  const handleSubmitRequest = async () => {
    if (!selectedSkillId || !availableTime || !proficiencyLevel) {
      alert('Please fill all fields');
      return;
    }

    if (new Date(availableTime) <= new Date()) {
      alert('Please select a future date and time');
      return;
    }

    setRequestLoading(true);

    try {
      const res = await api.createMatchRequest(
        selectedPeer.id,
        Number(selectedSkillId),
        proficiencyLevel.toLowerCase(),
        availableTime
      );

      if (res.success) {
        setSuccessMessage("Interview request submitted successfully. You can track it in Schedule.");
        closeModal();

        setTimeout(() => {
          navigate("/dashboard/schedule");
        }, 1200);
      }

    } catch (err) {
      alert(err?.data?.error || err?.message || 'Failed to send request');
    } finally {
      setRequestLoading(false);
    }
  };

  const myPracticeSkills = mySkills.filter(
    (skill) => skill.level === 'want_practice'
  );

  const filteredPeers = peers.filter((peer) => {
    const skillList = (peer.skills || '').split(', ');

    const matchesSearch =
      peer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      peer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skillList.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilters =
      selectedFilters.includes("All") ||
      selectedFilters.some((f) => skillList.includes(f));

    return matchesSearch && matchesFilters;
  });
  const filterOptions = [
    "All",
    ...allSkills.map((skill) => skill.name)
  ];

  const selectedPeerSkills = selectedPeer?.skills
    ? allSkills.filter((skill) =>
      selectedPeer.skills.split(', ').includes(skill.name)
    )
    : [];
  if (loading) return <div className="max-w-7xl mx-auto p-8">Loading...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-8 text-red-500">{error}</div>;

  const currentUserHasPracticeSkills = peers.length > 0 || allSkills.length > 0; // temporary fallback
  return (
    <>
      {successMessage && (
        <div className="max-w-7xl mx-auto mb-4 rounded-2xl bg-green-50 border border-green-200 px-4 py-3 text-green-700 text-sm font-medium">
          {successMessage}
        </div>
      )}
      <div
        className={`max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 ${showModal ? 'pointer-events-none select-none overflow-hidden h-[calc(100vh-2rem)]' : ''
          }`}
      >        {/* Header Area */}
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

        {/* Search & Filter */}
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

            {filterOptions.map((tab) => {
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

        {/* Matches */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Zap size={18} className="text-[#2cc6b3] fill-[#2cc6b3]" />
            <h3 className="font-bold text-gray-800 text-lg">Top Suggested Matches</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPeers.length > 0 ? (
              filteredPeers.map((peer) => {
                const skillList = peer.skills
                  ? peer.skills.split(', ').filter(Boolean)
                  : [];
                return (
                  <div
                    key={peer.id}
                    className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden"
                  >
                    <div className="absolute top-6 right-6 text-right">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest block mb-1">
                        Rating
                      </span>
                      <span className="text-2xl font-black text-[#2cc6b3]">{peer.rating}</span>
                    </div>

                    <div className="mb-6 pt-2 pr-14">
                      <h4 className="font-bold text-gray-800 text-lg leading-tight">{peer.name}</h4>
                      <p className="text-xs text-gray-400 font-medium mt-1 leading-tight">{peer.email}</p>
                      <p className="text-[10px] text-[#2cc6b3] font-bold mt-1 uppercase tracking-tighter">
                        {peer.college || 'N/A'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {skillList.map((skill, i) => (
                        <span
                          key={i}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-tight ${i === 0 ? "bg-[#e6f6f4] text-[#2cc6b3]" : "bg-[#f8fafb] text-gray-500"
                            }`}
                        >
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

                    {peer.matchScore !== undefined && (
                      <div className="mb-4 px-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                          Match Score{" "}
                        </span>
                        <span className="text-[11px] text-[#2cc6b3] font-black">{peer.matchScore}</span>
                      </div>
                    )}

                    <button
                      onClick={() => handleRequestInterview(peer)}
                      className="w-full bg-gradient-to-r from-[#0F6BFF] to-[#12B5FF]
text-white
shadow-[0_10px_30px_rgba(18,181,255,0.25)]  py-4 rounded-2xl font-bold text-sm  transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <MessageSquare size={18} /> Request for This Skill                    </button>
                  </div>
                );
              })
            ) : (
              <div className="col-span-3 py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200 px-6">
                <p className="text-gray-700 font-semibold text-lg">No suitable matches found</p>

                {searchTerm ? (
                  <p className="text-gray-400 font-medium mt-2">
                    No matches found for "{searchTerm}".
                  </p>
                ) : myPracticeSkills.length === 0 ? (
                  <p className="text-gray-400 font-medium mt-2">
                    Add at least one practice skill to see relevant interviewers.
                  </p>
                ) : selectedFilters.includes("All") ? (
                  <p className="text-gray-400 font-medium mt-2">
                    No peers currently match the skills you want to practice.
                  </p>
                ) : (
                  <p className="text-gray-400 font-medium mt-2">
                    No peers found for the selected skill filter.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Glassmorphism Modal */}
      {showModal && selectedPeer && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[999]" onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[28px] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.14)] px-6 py-6"          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 className="text-xl font-bold text-gray-800 leading-tight">Request Interview</h3>
                <p className="text-sm text-gray-500 mt-1">
                  We’ll match you with a suitable interviewer based on this skill.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="h-9 w-9 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 transition-all"              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Skill */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">
                  Skill
                </label>
                <div className="relative">
                  <select
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    className="w-full appearance-none px-4 py-3.5 rounded-2xl bg-[#f6f7f9] border border-transparent text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20 focus:bg-[#f6f7f9]">
                    <option value="">Select a skill</option>
                    {selectedPeerSkills.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Proficiency Level */}
              <div>

                <div className="relative">
                  <select
                    value={proficiencyLevel}
                    onChange={(e) => setProficiencyLevel(e.target.value)}
                    className="w-fit appearance-none px-4 py-3.5 rounded-2xl border border-white/40 bg-white/70 backdrop-blur-md text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20"
                  >
                    <option value="">Choose your level</option>
                    {PROFICIENCY_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Topic */}
              {/* <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">
                  Topic
                </label>
                <input
                  type="text"
                  placeholder="e.g. Arrays, DBMS, System Design basics..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#f6f7f9] border border-transparent text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20 focus:bg-[#f6f7f9] placeholder:text-gray-400" />
              </div> */}

              {/* Preferred Time */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">
                  Preferred Time
                </label>
                <input
                  type="datetime-local"
                  value={availableTime}
                  onChange={(e) => setAvailableTime(e.target.value)}
                  min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#f6f7f9] border border-transparent text-sm text-gray-700 font-medium outline-none focus:ring-2 focus:ring-[#2cc6b3]/20 focus:bg-[#f6f7f9]" />
              </div>
              <p className="text-xs text-gray-500">
                Suggested from the selected profile. The system will assign the best available interviewer for your chosen skill.
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeModal}
                className="flex-1 py-3.5 rounded-2xl bg-[#f3f4f6] text-sm font-bold text-gray-600 hover:bg-[#eaecef] transition-all"              >
                Cancel
              </button>

              <button
                onClick={handleSubmitRequest}
                disabled={requestLoading || selectedPeerSkills.length === 0}
                className="flex-1 py-3.5 rounded-2xl bg-[#2cc6b3] text-white text-sm font-bold shadow-lg shadow-[#2cc6b3]/20 hover:bg-[#25a898] transition-all disabled:opacity-60"
              >
                {requestLoading ? 'Sending...' : selectedPeerSkills.length === 0 ? 'No Skills Available' : 'Send Request'}              </button>
            </div>
          </div>
        </div >
      )}
    </>
  );
};

export default Matches;