import { useState } from "react";
import AuthModal from "./AuthModal";

export default function Hero() {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <section
        className={`relative min-h-[80vh] flex items-center justify-center transition ${
          showAuth ? "blur-sm pointer-events-none" : ""
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 via-black to-purple-900/40"></div>

        <div className="relative z-10 max-w-5xl mx-auto text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Master Your{" "}
            <span className="text-red-500">Interview Skills</span>
          </h1>

          <p className="text-white/70 max-w-2xl mx-auto mb-10 text-lg">
            Practice mock interviews with peers through our reciprocal
            credit-based platform.
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => setShowAuth(true)}
              className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-lg font-medium transition"
            >
              Get Started
            </button>

            <button
              onClick={() => setShowAuth(true)}
              className="bg-white/10 hover:bg-white/20 px-8 py-3 rounded-lg font-medium transition"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
