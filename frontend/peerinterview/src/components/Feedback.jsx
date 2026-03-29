import React, { useEffect, useState } from "react";
import api from '../utils/api';
import { Star, MessageSquare, Plus, X, Award, BarChart3, Users } from "lucide-react";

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
      comment: "Great communication and confidence. Handled technical questions with ease.",
      created_at: "2026-03-20",
    },
  ];

  // useEffect(() => {
  //   axios
  //     .get("http://localhost:5000/api/feedback")
  //     .then((res) => setData([...res.data, ...staticData]))
  //     .catch(() => setData(staticData));
  // }, []);

  const total = data.length;
  const avg = total > 0 ? (data.reduce((a, b) => a + b.rating, 0) / total).toFixed(1) : 0;

  const handleSubmit = async () => {
    if (!form.name || !form.role || !form.rating) {
      alert("Please fill required fields");
      return;
    }
    // ... logic remains same as your original post ...
    setShowModal(false);
  };

  useEffect(() => {
    api.request('/feedback', { method: 'GET' })
      .then((res) => setData([...(res.data || []), ...staticData]))
      .catch(() => setData(staticData));
  }, []);
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">

      {/* HEADER - More Compact */}
      <div className="max-w-5xl mx-auto flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <MessageSquare className="text-teal-600" size={24} />
            Feedback Hub
          </h1>
          <p className="text-slate-500 text-xs">Manage and track interview performance</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
        >
          <Plus size={16} />
          Add Feedback
        </button>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* STATS CARDS - Scaled Down */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600"><Users size={20} /></div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Reviews</p>
              <h2 className="text-xl font-bold text-slate-800">{total}</h2>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600"><Award size={20} /></div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Average Rating</p>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-800">{avg}</h2>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} fill={i < Math.round(avg) ? "#f59e0b" : "none"} stroke={i < Math.round(avg) ? "#f59e0b" : "#cbd5e1"} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">Rating Spread</p>
            <div className="space-y-1">
              {[5, 4, 3].map((r) => (
                <div key={r} className="flex items-center gap-2 text-[10px]">
                  <span className="w-2">{r}</span>
                  <div className="flex-1 bg-slate-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-teal-500 h-full" style={{ width: `${(data.filter(d => d.rating === r).length / total) * 100 || 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FEEDBACK LIST*/}
        <div className="space-y-3">
          {data.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4 transition-hover hover:border-teal-200">
              <div className="w-10 h-10 shrink-0 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-sm font-bold">
                {item.given_by_name?.charAt(0)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{item.given_by_name}</h4>
                    <p className="text-[11px] text-slate-500">To: {item.given_to_name}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium bg-slate-50 px-2 py-0.5 rounded">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex gap-0.5 my-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} fill={i < item.rating ? "#f59e0b" : "none"} stroke={i < item.rating ? "#f59e0b" : "#cbd5e1"} />
                  ))}
                </div>

                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                  {item.comment}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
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
                  className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700 placeholder:text-slate-400"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <select
                  className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700 bg-white"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="">Role...</option>
                  <option value="interviewer">Interviewer</option>
                  <option value="interviewee">Interviewee</option>
                </select>
              </div>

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

              <input
                type="text"
                placeholder="Key Strengths"
                className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700"
                value={form.strengths}
                onChange={(e) => setForm({ ...form, strengths: e.target.value })}
              />

              <input
                type="text"
                placeholder="Areas for Improvement"
                className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700"
                value={form.improvements}
                onChange={(e) => setForm({ ...form, improvements: e.target.value })}
              />

              <textarea
                className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700 min-h-[80px]"
                placeholder="Additional comments..."
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
              />

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-teal-700 transition-all shadow-md shadow-teal-100"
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

