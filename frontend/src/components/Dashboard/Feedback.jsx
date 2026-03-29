import React, { useEffect, useState } from "react";
import axios from "axios";
import { Star, MessageSquare, Plus, X, Award, Users } from "lucide-react";

const Feedback = () => {
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    role: "",
    rating: 0,
    strengths: "",
    improvements: "",
    comment: "",
  });

  const staticData = [
    {
      id: "s1",
      given_by_name: "Demo User",
      given_to_name: "Candidate",
      rating: 5,
      comment:
        "Great communication and confidence. Handled technical questions with ease.",
      created_at: "2026-03-20",
    },
  ];

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/feedback")
      .then((res) => setData([...res.data, ...staticData]))
      .catch(() => setData(staticData));
  }, []);

  const total = data.length;
  const avg =
    total > 0
      ? (data.reduce((a, b) => a + b.rating, 0) / total).toFixed(1)
      : 0;

  const handleSubmit = async () => {
    if (!form.name || !form.role || !form.rating) {
      alert("Please fill required fields");
      return;
    }
    setShowModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

      {/* HEADER */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 bg-clip-text text-transparent flex items-center gap-2">
            <MessageSquare size={24} />
            Feedback Hub
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage and track interview performance
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-400 to-blue-500 text-white rounded-2xl text-sm font-bold shadow-lg hover:scale-105 transition-all"
        >
          <Plus size={16} />
          Add Feedback
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-[#e6f6f4] rounded-2xl">
            <Users size={20} className="text-[#2cc6b3]" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
              Total Reviews
            </p>
            <h2 className="text-2xl font-black text-gray-800">{total}</h2>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-yellow-50 rounded-2xl">
            <Award size={20} className="text-yellow-500" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
              Average Rating
            </p>

            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black text-gray-800">{avg}</h2>

              {/* ⭐ Visible Stars */}
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    fill={i < Math.round(avg) ? "#f59e0b" : "none"}
                    stroke={i < Math.round(avg) ? "#f59e0b" : "#cbd5e1"}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEEDBACK LIST */}
      <div className="space-y-4">
        {data.map((item) => (
          <div
            key={item.id}
            className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-gray-800">
                  {item.given_by_name}
                </h4>
                <p className="text-[11px] text-gray-400">
                  To: {item.given_to_name}
                </p>
              </div>
              <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
                {new Date(item.created_at).toLocaleDateString()}
              </span>
            </div>

            {/* ⭐ Stars */}
            <div className="flex gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < item.rating ? "#f59e0b" : "none"}
                  stroke={i < item.rating ? "#f59e0b" : "#cbd5e1"}
                />
              ))}
            </div>

            <p className="text-gray-600 text-sm leading-relaxed">
              {item.comment}
            </p>
          </div>
        ))}
      </div>

      {/* 🔴 ORIGINAL MODAL (UNCHANGED) */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden">
            
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold text-teal-700">Submit Feedback</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full border border-slate-200 p-2 rounded-lg text-sm"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <select
                  className="w-full border border-slate-200 p-2 rounded-lg text-sm"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="">Role...</option>
                  <option value="interviewer">Interviewer</option>
                  <option value="interviewee">Interviewee</option>
                </select>
              </div>

              {/* ⭐ ORIGINAL STAR STYLE */}
              <div className="flex items-center gap-3 py-1">
                <span className="text-xs font-semibold text-slate-500">Rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setForm({ ...form, rating: n })}>
                      <Star size={20} fill={n <= form.rating ? "#14b8a6" : "none"} stroke="#14b8a6" />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                className="w-full border border-slate-200 p-2 rounded-lg text-sm"
                placeholder="Additional comments..."
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
              />

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feedback;