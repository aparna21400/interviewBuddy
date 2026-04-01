import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar, Clock, Filter, Video, FileText,
  ChevronRight, Plus, MonitorPlay, CheckCircle2,
  X, Copy, ExternalLink
} from "lucide-react";
import api from '../lib/api';

const Schedule = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showReschedule, setShowReschedule] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [newTime, setNewTime] = useState('');
  const { user } = useAuth();

  const refetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await api.getMyInterviews();
      console.log('Get interviews:', res);
       if (res.success) {
        setInterviews(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetchInterviews();
  }, []);

  const handleAction = async (payload) => {
    try {
      const res = await api.updateInterviewStatus(payload.id, payload);
      if (res.success) {
        refetchInterviews();
        setSuccessMsg('Action completed successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  // FIX: tab filter now matches exact backend status values (lowercase)
  const filteredInterviews = activeTab === "All"
    ? interviews
    : activeTab === "Cancelled"
      ? interviews.filter(int => ['cancelled', 'rejected'].includes(int.status))
      : interviews.filter(int => int.status === activeTab.toLowerCase());

  const statusTabs = ["All", "Requested", "Accepted", "Scheduled", "Completed", "Cancelled"];

  if (loading) return <div className="max-w-7xl mx-auto p-8">Loading...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-8 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Interview Schedule</h2>
          <p className="text-gray-400 text-sm mt-1">Manage your upcoming and past interviews</p>
        </div>
        {/* FIX: triggers auto-scheduler on backend for all accepted interviews */}
        <button
          onClick={async () => {
            try {
              const res = await api.request('/schedule/run', { method: 'POST' });
              if (res.success) {
                // refresh list after scheduling
                const updated = await api.getMyInterviews();
                if (updated.success) setInterviews(updated.data);
              }
            } catch (err) {
              alert('Failed to run scheduler');
            }
          }}
          className="px-6 py-3 bg-[#2cc6b3] text-white font-bold rounded-2xl shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all active:scale-95"
        >
          + Schedule New
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="p-3 bg-white rounded-xl text-gray-400 border border-gray-50 shadow-sm">
          <Filter size={20} />
        </div>
        {statusTabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${isActive
                ? "bg-[#2cc6b3] text-white border-[#2cc6b3] shadow-lg shadow-[#2cc6b3]/20"
                : "bg-white text-gray-400 border-gray-50 hover:bg-gray-50"
                }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Sessions List */}
      <div className="space-y-4">
        {filteredInterviews.length > 0 ? (
          filteredInterviews.map((interview) => (
            <div key={interview.id} className="bg-white p-6 rounded-[24px] border border-gray-50 shadow-sm hover:shadow-lg transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#f8fafb] rounded-2xl">
                    <Calendar className="text-[#2cc6b3]" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">Interview #{interview.id}</h3>
                    {/* FIX: backend returns skill_name as 'skill', level as 'level' */}
                    <p className="text-gray-400 text-sm">Skill: {interview.skill} | Level: {interview.level || 'N/A'}</p>
                    {/* FIX: backend returns requester_name and interviewer_name */}
                    <p className="text-gray-400 text-sm">
                      {interview.requester_name} ↔ {interview.interviewer_name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${interview.status === 'scheduled' ? 'text-blue-500 bg-blue-50' :
                    interview.status === 'completed' ? 'text-green-500 bg-green-50' :
                      interview.status === 'accepted' ? 'text-purple-500 bg-purple-50' :
                        interview.status === 'rejected' ? 'text-red-500 bg-red-50' :
                          'text-gray-500 bg-gray-50'
                    }`}>
                    {interview.status}
                  </span>
                  {/* FIX: backend column is scheduled_time */}
                  {interview.scheduled_time && (
                    <p className="text-gray-400 text-sm mt-1">
                      {new Date(interview.scheduled_time).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              {interview.status === 'scheduled' && interview.meet_link && (
                <div className="mt-4 p-4 bg-[#f8fafb] rounded-2xl">
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <Video size={16} />
                    <span className="text-sm font-bold">Google Meet Link</span>
                  </div>
                  <a
                    href={interview.meet_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2cc6b3] hover:underline text-sm break-all"
                  >
                    {interview.meet_link}
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between mt-6">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Role-based actions */}
                  {interview.status === 'requested' && interview.interviewer_id === user?.id && (
                    <>
                      <button onClick={() => handleAction({ id: interview.id, status: 'accepted' })}>
                        Accept
                      </button>
                      <button onClick={() => handleAction({ id: interview.id, status: 'rejected' })}>
                        Decline
                      </button>
                    </>
                  )}
                  {['requested', 'scheduled'].includes(interview.status) && interview.requester_id === user?.id && (
                    <>
                      <button onClick={() => handleAction({ id: interview.id, status: 'cancelled' })}>
                        Cancel
                      </button>
                      <button onClick={() => { setSelectedInterview(interview); setShowReschedule(true); }}>
                        Reschedule
                      </button>
                    </>
                  )}

                  {interview.status === 'scheduled' && user?.role === 'interviewer' && (
                    <button
                      onClick={() => handleAction({ id: interview.id, status: 'completed' })}
                      className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 transition"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center bg-white rounded-[24px] border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No interviews found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;