import React from "react";
import { X, Copy, ExternalLink, Calendar, Clock, UserCircle2, BadgeInfo } from "lucide-react";

const formatDateTime = (value) => {
  if (!value) return "Not scheduled";
  return new Date(value).toLocaleString();
};

const JoinInterviewModal = ({ isOpen, onClose, interview }) => {
  if (!isOpen || !interview) return null;

  const handleCopy = async () => {
    if (!interview.meet_link) return;
    try {
      await navigator.clipboard.writeText(interview.meet_link);
      alert("Meeting link copied");
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleJoin = () => {
    if (!interview.meet_link) return;
    window.open(interview.meet_link, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-xl rounded-3xl border border-white/50 bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Interview Details</h2>
            <p className="mt-1 text-sm text-slate-500">
              Join or copy the meeting link from here.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <UserCircle2 className="text-teal-600" size={20} />
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">With</p>
              <p className="font-semibold text-slate-800">{interview.partnerName || "N/A"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <BadgeInfo className="text-blue-600" size={20} />
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Your Role</p>
              <p className="font-semibold capitalize text-slate-800">
                {interview.myRole || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="text-violet-600" size={20} />
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Skill</p>
              <p className="font-semibold text-slate-800">{interview.skill || "N/A"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="text-orange-600" size={20} />
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Scheduled Time</p>
              <p className="font-semibold text-slate-800">
                {formatDateTime(interview.scheduled_time)}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs uppercase tracking-wide text-slate-500">Meeting Link</p>
            <div className="break-all rounded-xl border bg-white px-3 py-2 text-sm text-slate-700">
              {interview.meet_link || "Meeting link not available yet"}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleJoin}
            disabled={!interview.meet_link}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ExternalLink size={18} />
            Join Meeting
          </button>

          <button
            onClick={handleCopy}
            disabled={!interview.meet_link}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy size={18} />
            Copy Link
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinInterviewModal;