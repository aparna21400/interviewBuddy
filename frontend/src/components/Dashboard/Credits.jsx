import React, { useState, useMemo } from 'react';
import { 
  Coins, ArrowUpRight, ArrowDownLeft, Gift, Star, TrendingUp, Users, Zap, X 
} from "lucide-react";

const Credits = () => {
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const [transactions, setTransactions] = useState([
    { id: 1, title: "Conducted mock interview with Alex Chen", date: "Feb 3, 2026 • 4:30 PM", amount: 1, type: "earn", icon: <ArrowDownLeft className="text-[#00a78e]" size={18} />, bg: "bg-[#e6f6f4]" },
    { id: 2, title: "Scheduled interview with Priya Sharma", date: "Feb 3, 2026 • 2:00 PM", amount: -1, type: "spend", icon: <ArrowUpRight className="text-red-400" size={18} />, bg: "bg-red-50" },
    { id: 3, title: "Weekly streak bonus (5 days)", date: "Feb 2, 2026 • 12:00 AM", amount: 2, type: "earn", icon: <Gift className="text-yellow-500" size={18} />, bg: "bg-yellow-50" },
    { id: 4, title: "Received 5-star feedback from Jordan Lee", date: "Feb 1, 2026 • 6:15 PM", amount: 1, type: "earn", icon: <Star className="text-[#00a78e]" size={18} />, bg: "bg-[#e6f6f4]" },
    { id: 5, title: "Purchased credit pack", date: "Jan 28, 2026 • 3:45 PM", amount: 10, type: "earn", icon: <Coins size={18} className="text-purple-400" />, bg: "bg-purple-50" },
  ]);

  // Dynamic balance calculation
  const balance = useMemo(() => {
    return transactions.reduce((acc, curr) => acc + curr.amount, 0);
  }, [transactions]);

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
    setTransactions([newTransaction, ...transactions]);
    setShowPurchaseModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 bg-clip-text text-transparent">
            Credits
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage your credits and view transaction history</p>
        </div>
        <button 
          onClick={() => setShowPurchaseModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-[#2cc6b3]/20 hover:scale-105 transition-all"
        >
          + Buy Credits
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Current Balance", val: balance, icon: <Coins className="text-[#2cc6b3]" size={20} />, gradient: true },
          { label: "Earned this month", val: transactions.filter(t => t.amount > 0).reduce((a,c)=>a+c.amount,0), icon: <TrendingUp className="text-purple-400" size={20} /> },
          { label: "Spent this month", val: Math.abs(transactions.filter(t => t.amount < 0).reduce((a,c)=>a+c.amount,0)), icon: <ArrowUpRight className="text-red-400" size={20} /> },
        ].map((stat,i) => (
          <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-[#f8fafb] rounded-2xl">{stat.icon}</div>
            <div>
              <p className={`text-2xl font-black leading-none ${stat.gradient ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 bg-clip-text text-transparent' : 'text-gray-800'}`}>{stat.val}</p>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {transactions.map((t) => (
          <div key={t.id} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-xl transition-all duration-300 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className={`w-11 h-11 ${t.bg} rounded-xl flex items-center justify-center`}>{t.icon}</div>
              <div>
                <h4 className="text-sm font-bold text-gray-700">{t.title}</h4>
                <p className="text-[10px] text-gray-400 font-medium mt-1">{t.date}</p>
              </div>
            </div>
            <span className={`text-sm font-black ${t.amount > 0 ? 'text-gray-800' : 'text-red-400'}`}>
              {t.amount > 0 ? `+${t.amount}` : t.amount} credits
            </span>
          </div>
        ))}
      </div>

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Buy Credits</h3>
              <button onClick={() => setShowPurchaseModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-400"/>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[5,10,20,50].map(amt => (
                <button 
                  key={amt} 
                  onClick={() => handlePurchase(amt)}
                  className="p-4 border-2 border-gray-50 rounded-2xl hover:border-[#2cc6b3] hover:bg-[#e6f6f4] transition-all group"
                >
                  <p className="text-lg font-black text-gray-700 group-hover:text-[#2cc6b3]">{amt} Credits</p>
                  <p className="text-[10px] text-gray-400 font-bold">₹{amt*10}</p>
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