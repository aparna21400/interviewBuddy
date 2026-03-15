import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Briefcase,
  Calendar,
  Clock,
  Globe,
  Timer,
  FileText,
  MessageSquare
} from "lucide-react";

const RequestInterview = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("Interviewee");
  const [type, setType] = useState("Mock Interview");
  const [domain, setDomain] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [language, setLanguage] = useState("English");
  const [duration, setDuration] = useState("45 minutes");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [topicInput, setTopicInput] = useState("");
  const [topics, setTopics] = useState([]);

  const [notes, setNotes] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");

  const credits = 12;
  const cost = 1;

  const maxTopics = 5;

  const limitWords = (text, limit) => {
    return text.split(/\s+/).slice(0, limit).join(" ");
  };

  const handleAddTopic = () => {
    if (topicInput && topics.length < maxTopics) {
      setTopics([...topics, topicInput]);
      setTopicInput("");
    }
  };

  const removeTopic = (index) => {
    setTopics(topics.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!domain || !date || !time) {
      alert("Please complete required fields");
      return;
    }

    const newInterview = {
      id: Date.now(),
      role,
      type,
      domain,
      experience,
      language,
      duration,
      date,
      time,
      topics,
      notes,
      additionalDetails,
      status: "Scheduled"
    };

    navigate("/dashboard/schedule", { state: { newInterview } });
  };

  const handleSaveDraft = () => {
    const draft = {
      role,
      type,
      domain,
      experience,
      language,
      duration,
      date,
      time,
      topics,
      notes,
      additionalDetails
    };

    localStorage.setItem("interviewDraft", JSON.stringify(draft));
    alert("Draft Saved");
  };

  const handleCancel = () => {
    navigate("/dashboard/schedule");
  };

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">
        Request New Interview
      </h2>

      <div className="bg-white border rounded-2xl shadow-md p-8 space-y-8">
        {/* Role */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Your Role
          </label>
          <div className="flex gap-3 mt-3">
            {["Interviewee", "Interviewer"].map((item) => (
              <button
                key={item}
                onClick={() => setRole(item)}
                className={`px-4 py-2 rounded-xl border transition
${
  role === item
    ? "bg-[#2cc6b3] text-white border-[#2cc6b3]"
    : "bg-white text-gray-600 hover:bg-gray-100"
}`}
              >
                <User size={16} className="inline mr-1" />
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Interview Type */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Interview Type
          </label>
          <div className="relative mt-2">
            <Briefcase size={18} className="absolute left-3 top-3 text-gray-400" />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
            >
              <option>Mock Interview</option>
              <option>Practice Interview</option>
              <option>Technical Interview</option>
              <option>Behavioral Interview</option>
            </select>
          </div>
        </div>

        {/* Domain */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Domain / Topic
          </label>
          <div className="relative mt-2">
            <Briefcase size={18} className="absolute left-3 top-3 text-gray-400" />
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
            >
              <option value="">Select Topic</option>
              <option>Data Structures & Algorithms</option>
              <option>System Design</option>
              <option>Frontend Development</option>
              <option>Backend Development</option>
              <option>Behavioral / HR</option>
            </select>
          </div>
        </div>

        {/* Experience */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Experience Level
          </label>
          <div className="flex gap-3 mt-3">
            {["Beginner", "Intermediate", "Advanced"].map((item) => (
              <button
                key={item}
                onClick={() => setExperience(item)}
                className={`px-4 py-2 rounded-xl border
${
  experience === item
    ? "bg-[#2cc6b3] text-white border-[#2cc6b3]"
    : "bg-white text-gray-600 hover:bg-gray-100"
}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Preferred Language
          </label>
          <div className="relative mt-2">
            <Globe size={18} className="absolute left-3 top-3 text-gray-400" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
            >
              <option>English</option>
              <option>Hindi</option>
            </select>
          </div>
        </div>

        {/* Date and Time */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-600">
              Preferred Date
            </label>
            <div className="relative mt-2">
              <Calendar size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600">
              Preferred Time
            </label>
            <div className="relative mt-2">
              <Clock size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
              />
            </div>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Interview Duration
          </label>
          <div className="relative mt-2">
            <Timer size={18} className="absolute left-3 top-3 text-gray-400" />
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full pl-10 p-3 border rounded-xl bg-gray-100 text-black"
            >
              <option>30 minutes</option>
              <option>45 minutes (Recommended)</option>
              <option>60 minutes</option>
            </select>
          </div>
        </div>

        {/* Topics */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Specific Topics
          </label>
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Binary Trees, Dynamic Programming..."
              className="flex-1 p-3 border rounded-xl bg-gray-100 text-black"
            />
            <button
              onClick={handleAddTopic}
              disabled={topics.length >= maxTopics}
              className="px-4 bg-[#2cc6b3] text-white rounded-xl"
            >
              Add
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {topics.length}/5 topics added
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            {topics.map((t, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg text-sm text-black"
              >
                <span>{t}</span>
                <button
                  onClick={() => removeTopic(i)}
                  className="text-red-500 font-bold"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Preparation Notes */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Preparation Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(limitWords(e.target.value, 100))}
            rows="4"
            className="w-full mt-2 p-4 border rounded-xl bg-gray-100 text-black"
          />
          <p className="text-xs text-gray-400">Max 100 words</p>
        </div>

        {/* Additional Details */}
        <div>
          <label className="text-sm font-semibold text-gray-600">
            Additional Details
          </label>
          <textarea
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(limitWords(e.target.value, 50))}
            rows="3"
            className="w-full mt-2 p-4 border rounded-xl bg-gray-100 text-black"
          />
          <p className="text-xs text-gray-400">Max 50 words</p>
        </div>

        {/* Credit info */}
        <div className="border-t pt-6 text-sm text-gray-500">
          <p>💎 This will cost {cost} credit</p>
          <p>⏳ Average match time: 2–5 minutes</p>
          <p>Credits Available: {credits}</p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            onClick={handleSubmit}
            className="px-8 py-3 bg-[#2cc6b3] text-white rounded-xl font-semibold"
          >
            Find Interview Partner
          </button>
          <button
            onClick={handleSaveDraft}
            className="px-6 py-3 border rounded-xl text-gray-600"
          >
            Save Draft
          </button>
          <button onClick={handleCancel} className="px-6 py-3 text-gray-500">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestInterview;