import React, { useState } from 'react';
import {
  Calendar, Clock, Filter, Video, FileText,
  ChevronRight, Plus, MonitorPlay, CheckCircle2,
  X, Copy, ExternalLink
} from "lucide-react";

const Schedule = () => {
  // 1. Functional State for Tab Filtering
  const [activeTab, setActiveTab] = useState("All");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [formData, setFormData] = useState({
    role: "Interviewee",
    title: "",
    name: '',
    college: '',
    date: "",
    time: "",
    position: "",
    skills: ''
  });
  const [meetLink, setMeetLink] = useState('');

  const [sessions, setSessions] = useState([
    {
      id: 1,
      type: "Mock",
      role: "Interviewee",
      title: "DSA - Binary Trees & Graphs",
      partner: "Alex Chen",
      partnerRole: "Your interviewer",
      date: "Feb 4, 2026",
      time: "3:00 PM",
      status: "Scheduled",
      statusColor: "text-blue-500 bg-blue-50",
      avatar: "https://ui-avatars.com/api/?name=Alex+Chen&background=2cc6b3&color=fff"
    },
    {
      id: 2,
      type: "Practice",
      role: "Interviewer",
      title: "System Design - URL Shortener",
      partner: "Priya Sharma",
      partnerRole: "You're interviewing",
      date: "Feb 5, 2026",
      time: "11:00 AM",
      status: "Scheduled",
      statusColor: "text-blue-500 bg-blue-50",
      avatar: "https://ui-avatars.com/api/?name=Priya+Sharma&background=2cc6b3&color=fff"
    },
    {
      id: 3,
      type: "Mock",
      role: "Interviewee",
      title: "Behavioral - Leadership Experience",
      partner: "Jordan Lee",
      partnerRole: "Your interviewer",
      date: "Feb 6, 2026",
      time: "2:30 PM",
      status: "In Progress",
      statusColor: "text-orange-500 bg-orange-50",
      avatar: "https://ui-avatars.com/api/?name=Jordan+Lee&background=2cc6b3&color=fff"
    },
    {
      id: 4,
      type: "Practice",
      role: "Interviewer",
      title: "DSA - Dynamic Programming",
      partner: "Emma Wilson",
      partnerRole: "You're interviewing",
      date: "Feb 1, 2026",
      time: "4:00 PM",
      status: "Completed",
      statusColor: "text-teal-500 bg-[#e6f6f4]",
      avatar: "https://ui-avatars.com/api/?name=Emma+Wilson&background=2cc6b3&color=fff"
    }
  ]);

  // 2. Filtering Logic
  const filteredSessions = sessions.filter((session) => {
    switch (activeTab) {
      case "All":
        return true;
      case "Upcoming":
        return session.status === "Scheduled" || session.status === "In Progress";
      case "Completed":
        return session.status === "Completed";
      case "Mock":
        return session.type === "Mock";
      case "Practice":
        return session.type === "Practice";
      default:
        return true;
    }
  });

  const tabCounts = {
    All: sessions.length,
    Upcoming: sessions.filter(s => s.status !== "Completed").length,
    Completed: sessions.filter(s => s.status === "Completed").length,
    Mock: sessions.filter(s => s.type === "Mock").length,
    Practice: sessions.filter(s => s.type === "Practice").length,
  };

  const handleRequestInterview = () => {
    setShowModal(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const NewSession = {
      id: Date.now(),
      type: "Mock",
      role: formData.role === "Interviewee"
        ? "Your interviewer"
        : "You're interviewing",
      title: formData.title,
      name: formData.name,
      position: formData.position,
      date: new Date(formData.data).toDateString,
      time: formData.time,
      statusbar: "Scheduled",
      statusColor: "text-blue-500 bg-blue-50",
      avatar: `https://ui-avatars.com/api/?name=${formData.partner}&background=2cc6b3&color=fff`
    };

    setSessions((prev) => [NewSession, ...prev]);

    const link = `https://meet.google.com/${Math.random().toString(36).substring(2, 10)}`;
    setMeetLink(link);

    setFormData({
      role: "Interviewee",
      title: "",
      name: "",
      date: "",
      time: ""
    })
    setShowModal(false);
    setShowConfirmation(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(meetLink);
  };

  const upcomingInterviews = sessions.filter(
    (s) => s.status !== "completed"
  ).length;
  const totalInterviews = sessions.length;
  const totalPractice = sessions.reduce((acc, curr) => {
    return acc + (curr.duration || 0);
  }, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight 
            bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 
            bg-clip-text text-transparent">
          Schedule
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage your upcoming and past interviews</p>
        </div>
        <button
          onClick={handleRequestInterview}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all"
        >
          <Plus size={18} /> Request New Interview
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Upcoming Interviews", val: upcomingInterviews, icon: <Calendar className="text-[#2cc6b3]" size={20} /> },
          { label: "Total Practice Time", val: totalPractice, icon: <Clock className="text-purple-400" size={20} /> },
          { label: "Total Interviews", val: totalInterviews, icon: <Filter className="text-orange-400" size={20} /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-[#f8fafb] rounded-2xl">{stat.icon}</div>
            <div>
              <p className="text-2xl font-black text-gray-800 leading-none">{stat.val}</p>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Filters */}
      {["All", "Upcoming", "Completed", "Mock", "Practice"].map((tab) => (
  <button
    key={tab}
    onClick={() => setActiveTab(tab)}
    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all border ${
      activeTab === tab
        ? "bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white border-[#2cc6b3]"
        : "bg-white text-gray-400"
    }`}
  >
    {tab} ({tabCounts[tab]})
  </button>
))}

      {/* Dynamic Session Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSessions.map((session) => (
          <div key={session.id} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-2">
                <span className="px-2.5 py-1 bg-purple-50 text-purple-500 text-[9px] font-black rounded-lg uppercase">{session.type}</span>
                <span className="px-2.5 py-1 bg-gray-50 text-gray-400 text-[9px] font-black rounded-lg uppercase">{session.role}</span>
              </div>
              <span className={`px-2.5 py-1 ${session.statusColor} text-[9px] font-black rounded-lg uppercase tracking-wider`}>
                {session.status}
              </span>
            </div>

            <h4 className="font-bold text-gray-800 mb-4">{session.title}</h4>

            <div className="flex items-center gap-3 mb-6">
              <img src={session.avatar} alt={session.partner} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
              <div>
                <p className="text-sm font-bold text-gray-700 leading-none">{session.partner}</p>
                <p className="text-[10px] text-gray-400 font-medium mt-1">{session.partnerRole}</p>
              </div>
            </div>

            <div className="flex gap-4 mb-6">
              <div className="flex items-center gap-1.5 text-gray-400">
                <Calendar size={14} />
                <span className="text-[11px] font-bold">{session.date}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400">
                <Clock size={14} />
                <span className="text-[11px] font-bold">{session.time}</span>
              </div>
            </div>

            {session.status === "Completed" ? (
              <button className="w-full py-3.5 bg-[#f8fafb] text-gray-600 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-gray-100 transition-all">
                <FileText size={16} /> View Details
              </button>
            ) : (
              <div className="flex gap-2">
                <button className="flex-1 py-3.5 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#2cc6b3]/20 hover:scale-[1.02] transition-all">
                  <Video size={16} /> Join Interview
                </button>
                <button className="p-3.5 bg-[#f8fafb] text-gray-400 rounded-2xl hover:bg-gray-100 transition-all">
                  <FileText size={18} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Request Interview Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Request New Interview</h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="space-y-4">

              {/* Role */}
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              >
                <option value="Interviewee">Interviewee</option>
                <option value="Interviewer">Interviewer</option>
              </select>

              {/* Title */}
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="e.g. DSA - Graphs"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />

              {/* Partner */}
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Name"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                required
                placeholder="Position"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />
              {/* Date */}
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />

              {/* Time */}
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white rounded-xl font-bold"
              >
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Interview Requested!</h3>
              <button
                onClick={() => setShowConfirmation(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="text-center mb-6">
              <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                Your interview request has been submitted successfully. Here's your Google Meet link:
              </p>
              <div className="bg-gray-50 p-4 rounded-xl mb-4">
                <p className="text-sm text-gray-800 font-mono break-all">{meetLink}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                <Copy size={16} /> Copy Link
              </button>
              <a
                href={meetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white rounded-xl font-bold hover:bg-[#25b5a3] transition-colors"
              >
                <ExternalLink size={16} /> Join Meet
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;