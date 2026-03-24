import React, { useState } from 'react';
import { 
  Coins, ArrowUpRight, ArrowDownLeft, 
  Gift, Star, TrendingUp, UserPlus, ChevronRight, Zap, X, Users
} 
from "lucide-react";

const Credits = () => {
  // 1. Functional State
  const [balance, setBalance] = useState(12);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  
  const [transactions, setTransactions] = useState([
    { id: 1, title: "Conducted mock interview with Alex Chen", date: "Feb 3, 2026 • 4:30 PM", amount: 1, type: "earn", icon: <ArrowDownLeft className="text-[#00a78e]" size={18} />, bg: "bg-[#e6f6f4]" },
    { id: 2, title: "Scheduled interview with Priya Sharma", date: "Feb 3, 2026 • 2:00 PM", amount: -1, type: "spend", icon: <ArrowUpRight className="text-red-400" size={18} />, bg: "bg-red-50" },
    { id: 3, title: "Weekly streak bonus (5 days)", date: "Feb 2, 2026 • 12:00 AM", amount: 2, type: "earn", icon: <Gift className="text-yellow-500" size={18} />, bg: "bg-yellow-50" },
    { id: 4, title: "Received 5-star feedback from Jordan Lee", date: "Feb 1, 2026 • 6:15 PM", amount: 1, type: "earn", icon: <Star className="text-[#00a78e]" size={18} />, bg: "bg-[#e6f6f4]" },
    { id: 5, title: "Purchased credit pack", date: "Jan 28, 2026 • 3:45 PM", amount: 10, type: "earn", icon: <Coins size={18} className="text-purple-400" />, bg: "bg-purple-50" },
  ]);

  // 2. Purchase Logic
  const handlePurchase = (amount) => {
    const newTransaction = {
      id: Date.now(),
      title: "Purchased credit pack",
      date: "Just now",
      amount: amount,
      type: "earn",
      icon: <Coins size={18} className="text-purple-400" />,
      bg: "bg-purple-50"
    };
    setBalance(prev => prev + amount);
    setTransactions([newTransaction, ...transactions]);
    setShowPurchaseModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Credits</h2>
          <p className="text-gray-400 text-sm mt-1">Manage your credits and view transaction history</p>
        </div>
        <button 
          onClick={() => setShowPurchaseModal(true)}
          className="px-6 py-3 bg-[#2cc6b3] text-white font-bold rounded-2xl shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all active:scale-95"
        >
          + Buy Credits
        </button>
      </div>

      {/* Main Balance Banner */}
      <div className="bg-white rounded-[32px] border border-gray-50 shadow-sm overflow-hidden">
        <div className="bg-[#2cc6b3] p-10 text-white relative">
          <div className="relative z-10">
            <p className="text-[11px] font-bold uppercase tracking-widest opacity-80 mb-2">Current Balance</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black">{balance}</span>
              <span className="text-xl font-bold opacity-80 uppercase">credits</span>
            </div>
            <p className="text-xs font-medium opacity-70 mt-4">1 credit = 1 interview session</p>
          </div>
          <Coins size={80} className="absolute right-10 top-1/2 -translate-y-1/2 text-white opacity-10" />
        </div>
        <div className="px-10 py-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
          <span className="text-[#00a78e]">Earned this month: +8</span>
          <span className="text-red-400">Spent this month: -6</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Transaction History */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm">
          <h3 className="font-bold text-gray-800 text-lg mb-8">Transaction History</h3>
          <div className="space-y-6">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 ${t.bg} rounded-xl flex items-center justify-center`}>{t.icon}</div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-700">{t.title}</h4>
                    <p className="text-[10px] text-gray-300 font-bold uppercase">{t.date}</p>
                  </div>
                </div>
                <span className={`text-sm font-black ${t.amount > 0 ? 'text-gray-700' : 'text-red-400'}`}>
                  {t.amount > 0 ? `+${t.amount}` : t.amount} credits
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Earn Sidebar */}
        <div className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm h-fit">
          <div className="flex items-center gap-2 mb-8">
            <Zap size={18} className="text-yellow-400 fill-yellow-400" />
            <h3 className="font-bold text-gray-800 text-lg">Earn Credits</h3>
          </div>
          <div className="space-y-8">
            {[
              { label: "Conduct Interviews", reward: "+1", icon: <Users size={16}/>, bg: "bg-[#e6f6f4]" },
              { label: "Get 5-Star Ratings", reward: "+1", icon: <Star size={16}/>, bg: "bg-yellow-50" },
              { label: "Maintain Streaks", reward: "+2", icon: <TrendingUp size={16}/>, bg: "bg-purple-50" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex gap-3 items-center">
                  <div className={`w-9 h-9 ${item.bg} rounded-xl flex items-center justify-center text-gray-400`}>{item.icon}</div>
                  <h4 className="text-xs font-bold text-gray-700">{item.label}</h4>
                </div>
                <span className="text-[9px] font-black text-[#00a78e] bg-[#e6f6f4] px-2 py-1 rounded-lg">{item.reward}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Simple Modal for Buying Credits */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Buy Credits</h3>
              <button onClick={() => setShowPurchaseModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[5, 10, 20, 50].map(amt => (
                <button 
                  key={amt} 
                  onClick={() => handlePurchase(amt)}
                  className="p-4 border-2 border-gray-50 rounded-2xl hover:border-[#2cc6b3] hover:bg-[#e6f6f4] transition-all group"
                >
                  <p className="text-lg font-black text-gray-700 group-hover:text-[#2cc6b3]">{amt} Credits</p>
                  <p className="text-[10px] text-gray-400 font-bold">${amt * 0.50}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Credits;     