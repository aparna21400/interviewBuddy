import React, { useState, useEffect } from "react";
import { Coins, ArrowUpRight, ArrowDownLeft, X } from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";

const Credits = () => {
  const { isAuthenticated } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCreditData();
    }
  }, [isAuthenticated]);

  const fetchCreditData = async () => {
    try {
      setLoading(true);

      const [balanceRes, historyRes] = await Promise.all([
        api.getCreditBalance(),
        api.getCreditHistory(),
      ]);

      if (balanceRes.success) {
        setBalance(balanceRes.balance);
      }

      if (historyRes.success) {
        setTransactions(historyRes.transactions);
      }
    } catch (err) {
      console.error("Error fetching credits:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (amount) => {
    try {
      const response = await api.purchaseCredits(amount);

      if (response.success) {
        setBalance((prev) => prev + amount);

        const historyRes = await api.getCreditHistory();
        if (historyRes.success) {
          setTransactions(historyRes.transactions);
        }

        setShowPurchaseModal(false);
        alert("Credits purchased successfully!");
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8">
        Please login to view credits
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Credits</h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage your credits and view transaction history
          </p>
        </div>

        <button
          onClick={() => setShowPurchaseModal(true)}
          className="px-6 py-3 bg-[#2cc6b3] text-white font-bold rounded-xl"
        >
          + Buy Credits
        </button>
      </div>

      {/* Balance */}
      <div className="bg-white rounded-2xl shadow p-8">
        <div className="bg-[#2cc6b3] p-8 rounded-xl text-white relative">
          <p className="text-xs uppercase">Current Balance</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-5xl font-bold">{balance}</span>
            <span className="text-lg">credits</span>
          </div>

          <Coins
            size={70}
            className="absolute right-6 top-1/2 -translate-y-1/2 opacity-20"
          />
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white p-8 rounded-2xl shadow">
        <h3 className="font-bold text-lg mb-6">Transaction History</h3>

        {loading ? (
          <p>Loading...</p>
        ) : transactions.length === 0 ? (
          <p>No transactions yet</p>
        ) : (
          <div className="space-y-4">
            {transactions.map((t) => (
              <div
                key={t.id}
                className="flex justify-between items-center"
              >
                <div className="flex items-center gap-3">
                  {t.type === "earn" ? (
                    <ArrowDownLeft className="text-green-500" />
                  ) : (
                    <ArrowUpRight className="text-red-400" />
                  )}

                  <div>
                    <p className="font-semibold">{t.description}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(t.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span
                  className={`font-bold ${
                    t.type === "earn"
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {t.type === "earn" ? "+" : "-"}
                  {t.amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-xl w-[320px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Buy Credits</h3>

              <button
                onClick={() => setShowPurchaseModal(false)}
              >
                <X />
              </button>
            </div>

            <div className="space-y-3">
              {[10, 25, 50, 100].map((amt) => (
                <button
                  key={amt}
                  onClick={() => handlePurchase(amt)}
                  className="w-full p-3 border rounded-lg hover:bg-gray-50"
                >
                  {amt} Credits — ${(amt * 0.99).toFixed(2)}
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