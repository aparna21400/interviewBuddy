import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { 
  Calendar, Clock, Filter, Video, FileText, 
  Plus
} from "lucide-react";

const Schedule = () => {

  const [activeTab, setActiveTab] = useState("All");
  const navigate = useNavigate();

  const sessions = [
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
      statusColor: "text-[#2cc6b3] bg-[#e6f6f4]",
      avatar: "https://ui-avatars.com/api/?name=Emma+Wilson&background=2cc6b3&color=fff"
    }
  ];

  const filteredSessions = sessions.filter(session => {
    if (activeTab === "All") return true;
    if (activeTab === "Upcoming") return session.status !== "Completed";
    return session.status === activeTab || session.type === activeTab;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Schedule</h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage your upcoming and past interviews
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard/request-interview")}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#2cc6b3] text-white rounded-2xl text-sm font-bold shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all"
        >
          <Plus size={18} /> Request New Interview
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Upcoming Interviews", val: "3", icon: <Calendar className="text-[#2cc6b3]" size={20}/> },
          { label: "Total Practice Time", val: "12.5h", icon: <Clock className="text-purple-400" size={20}/> },
          { label: "Total Interviews", val: "5", icon: <Filter className="text-orange-400" size={20}/> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-[#f8fafb] rounded-2xl">{stat.icon}</div>
            <div>
              <p className="text-2xl font-black text-gray-800">{stat.val}</p>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-2">
        {["All", "Upcoming", "Completed", "Mock", "Practice"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-xs font-bold border transition-all ${
              activeTab === tab
                ? "bg-[#2cc6b3] text-white border-[#2cc6b3]"
                : "bg-white text-gray-400 border-gray-50 hover:bg-gray-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {filteredSessions.map((session) => (

          <div
            key={session.id}
            className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all"
          >

            <div className="flex justify-between items-start mb-6">

              <div className="flex gap-2">
                <span className="px-2.5 py-1 bg-purple-50 text-purple-500 text-[9px] font-black rounded-lg uppercase">
                  {session.type}
                </span>

                <span className="px-2.5 py-1 bg-gray-50 text-gray-400 text-[9px] font-black rounded-lg uppercase">
                  {session.role}
                </span>
              </div>

              <span className={`px-2.5 py-1 ${session.statusColor} text-[9px] font-black rounded-lg uppercase`}>
                {session.status}
              </span>

            </div>

            <h4 className="font-bold text-gray-800 mb-4">
              {session.title}
            </h4>

            <div className="flex items-center gap-3 mb-6">
              <img
                src={session.avatar}
                alt={session.partner}
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
              />
              <div>
                <p className="text-sm font-bold text-gray-700">
                  {session.partner}
                </p>
                <p className="text-[10px] text-gray-400">
                  {session.partnerRole}
                </p>
              </div>
            </div>

            <div className="flex gap-4 mb-6">

              <div className="flex items-center gap-1.5 text-gray-400">
                <Calendar size={14}/>
                <span className="text-[11px] font-bold">
                  {session.date}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-gray-400">
                <Clock size={14}/>
                <span className="text-[11px] font-bold">
                  {session.time}
                </span>
              </div>

            </div>

            {session.status === "Completed" ? (

              <button className="w-full py-3.5 bg-[#f8fafb] text-gray-600 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-gray-100">
                <FileText size={16}/> View Details
              </button>

            ) : (

              <div className="flex gap-2">

                <button className="flex-1 py-3.5 bg-[#2cc6b3] text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#2cc6b3]/20 hover:scale-[1.02]">
                  <Video size={16}/> Join Interview
                </button>

                <button className="p-3.5 bg-[#f8fafb] text-gray-400 rounded-2xl hover:bg-gray-100">
                  <FileText size={18}/>
                </button>

              </div>

            )}

          </div>

        ))}

      </div>

    </div>
  );
};

export default Schedule;