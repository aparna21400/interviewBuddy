import React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../lib/api";

const STATUS_COLORS = {
  requested: "#f59e0b",
  accepted: "#3b82f6",
  scheduled: "#10b981",
  in_progress: "#8b5cf6",
  completed: "#64748b",
  cancelled: "#ef4444",
  rejected: "#dc2626",
};

const formatPartnerName = (interview, currentUserId) => {
  const isRequester = Number(interview.requester_id) === Number(currentUserId);
  return isRequester
    ? interview.interviewer_name || "Interviewer"
    : interview.requester_name || "Candidate";
};

const getMyRole = (interview, currentUserId) => {
  return Number(interview.requester_id) === Number(currentUserId)
    ? "interviewee"
    : "interviewer";
};

export default function useInterviewEvents(currentUserId) {
  const [interviews, setInterviews] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const mapToCalendarEvents = useCallback((items = []) => {
    return items
      .filter(
        (item) =>
          item.scheduled_time &&
          ["accepted", "scheduled", "in_progress", "completed"].includes(item.status)
      )
      .map((item) => {
        const partnerName = formatPartnerName(item, currentUserId);
        const myRole = getMyRole(item, currentUserId);

        return {
          id: String(item.id),
          title: `${item.skill || "Interview"} with ${partnerName}`,
          start: item.scheduled_time,
          allDay: false,
          backgroundColor: STATUS_COLORS[item.status] || "#3b82f6",
          borderColor: STATUS_COLORS[item.status] || "#3b82f6",
          extendedProps: {
            ...item,
            partnerName,
            myRole,
          },
        };
      });
  }, [currentUserId]);

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/interviews/my");
      const items = res?.data?.data || res?.data?.interviews || [];

      setInterviews(items);
      setCalendarEvents(mapToCalendarEvents(items));
    } catch (err) {
      console.error("Failed to fetch interview events:", err);
      setError("Unable to load scheduled interviews.");
    } finally {
      setLoading(false);
    }
  }, [mapToCalendarEvents]);

  useEffect(() => {
    if (!currentUserId) return;
    fetchInterviews();
  }, [currentUserId, fetchInterviews]);

  return useMemo(
    () => ({
      interviews,
      calendarEvents,
      loading,
      error,
      refreshInterviewEvents: fetchInterviews,
    }),
    [interviews, calendarEvents, loading, error, fetchInterviews]
  );
}