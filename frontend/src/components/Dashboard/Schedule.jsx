import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Filter,
  Copy,
  ExternalLink,
} from "lucide-react";
import api from '../lib/api';

const Schedule = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { user } = useAuth();

  const upcomingEvents = React.useMemo(() => {
    if (!interviews?.length) return [];

    const now = new Date();

    return interviews
      .filter((i) => i.status === "scheduled" && i.scheduled_time)
      .map((i) => {
        const dateObj = new Date(i.scheduled_time);

        return {
          id: i.id,
          title: `Interview #${i.id}`,
          date: dateObj.toLocaleDateString(),
          time: dateObj.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          rawDate: dateObj,
        };
      })
      .filter((i) => i.rawDate > now)
      .sort((a, b) => a.rawDate - b.rawDate);
  }, [interviews]);
  
  const refetchInterviews = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getMyInterviews();
      console.log('Get interviews:', res);

      if (res.success) {
        setInterviews(res.data || []);
      } else {
        setInterviews([]);
      }
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Failed to load interviews');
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
        setSuccessMsg('Action completed successfully!');
        await refetchInterviews();
      }
    } catch (err) {
      alert(err?.data?.message || err?.message || 'Action failed');
    }
  };

  const handleCopyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      setSuccessMsg('Meeting link copied!');
    } catch (err) {
      alert('Failed to copy link');
    }
  };

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const filteredInterviews =
    activeTab === "All"
      ? interviews
      : activeTab === "Cancelled"
        ? interviews.filter((int) => ['cancelled', 'rejected'].includes(int.status))
        : interviews.filter((int) => int.status === activeTab.toLowerCase());

  const statusTabs = ["All", "Requested", "Scheduled", "Completed", "Cancelled"];

  if (loading) return <div className="max-w-7xl mx-auto p-8">Loading...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-8 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Interview Schedule</h2>
          <p className="text-gray-400 text-sm mt-1">Manage your upcoming and past interviews</p>
        </div>

        <button
          onClick={refetchInterviews}
          className="px-6 py-3 bg-[#2c62c6] text-white font-bold rounded-2xl shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all active:scale-95"
        >
          Refresh
        </button>
      </div>

      {successMsg && (
        <div className="rounded-2xl bg-green-50 border border-green-200 px-4 py-3 text-green-700 text-sm font-medium">
          {successMsg}
        </div>
      )}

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

      <div className="space-y-4">
        {filteredInterviews.length > 0 ? (
          filteredInterviews.map((interview) => {
            const isRequester = interview.requester_id === user?.id;
            const isInterviewer = interview.interviewer_id === user?.id;

            return (
              <div
                key={interview.id}
                className="bg-white p-6 rounded-[24px] border border-gray-50 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-[#f8fafb] rounded-2xl">
                      <Calendar className="text-[#2cc6b3]" size={24} />
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">
                        Interview #{interview.id}
                      </h3>

                      <p className="text-gray-400 text-sm">
                        Skill: {interview.skill_name || interview.skill || 'N/A'} | Level: {interview.level || 'N/A'}
                      </p>

                      <p className="text-gray-400 text-sm">
                        {interview.requester_name} ↔ {interview.interviewer_name}
                      </p>

                      <p className="text-xs font-semibold mt-2 text-[#2cc6b3]">
                        {isRequester ? "You are the requester" : isInterviewer ? "You are the interviewer" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${interview.status === 'scheduled'
                          ? 'text-blue-500 bg-blue-50'
                          : interview.status === 'completed'
                            ? 'text-green-500 bg-green-50'
                            : interview.status === 'requested'
                              ? 'text-amber-600 bg-amber-50'
                              : interview.status === 'accepted'
                                ? 'text-purple-500 bg-purple-50'
                                : interview.status === 'rejected'
                                  ? 'text-red-500 bg-red-50'
                                  : 'text-gray-500 bg-gray-50'
                        }`}
                    >
                      {interview.status}
                    </span>

                    {interview.scheduled_time && (
                      <p className="text-gray-400 text-sm mt-1">
                        {new Date(interview.scheduled_time).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                {interview.status === "requested" && isInterviewer && (
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() =>
                        handleAction({
                          id: interview.id,
                          status: "accepted",
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition"
                    >
                      Accept
                    </button>

                    <button
                      onClick={() =>
                        handleAction({
                          id: interview.id,
                          status: "rejected",
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {interview.status === "requested" && isRequester && (
                  <div className="mt-4">
                    <p className="text-sm text-amber-600 font-medium">
                      Waiting for interviewer response
                    </p>
                  </div>
                )}

                {interview.status === "scheduled" && (
                  <div className="mt-4 space-y-3">
                    {interview.scheduled_time && (
                      <p className="text-sm text-gray-600">
                        Scheduled for: {new Date(interview.scheduled_time).toLocaleString()}
                      </p>
                    )}

                    {interview.meet_link && (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={interview.meet_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
                        >
                          <ExternalLink size={16} />
                          Join Meeting
                        </a>

                        <button
                          onClick={() => handleCopyLink(interview.meet_link)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition"
                        >
                          <Copy size={16} />
                          Copy Link
                        </button>
                      </div>
                    )}

                    {isRequester && (
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() =>
                            handleAction({
                              id: interview.id,
                              status: "cancelled",
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {interview.status === "completed" && (
                  <div className="mt-4">
                    <p className="text-sm text-green-600 font-medium">
                      This interview has been completed.
                    </p>
                  </div>
                )}

                {['cancelled', 'rejected'].includes(interview.status) && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 font-medium">
                      This interview is no longer active.
                    </p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white p-10 rounded-[24px] border border-gray-50 shadow-sm text-center text-gray-400">
            No interviews found in this tab.
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;