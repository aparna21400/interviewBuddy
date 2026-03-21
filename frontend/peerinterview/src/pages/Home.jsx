import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/hero";
import Features from "../components/Features";
import CTA from "../components/CTA";
import Footer from "../components/Footer";
import AuthModal from "../components/AuthModal";
import Login from "./Login";
import Register from "./Register";
const Home = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authType, setAuthType] = useState("login");

  const openAuth = (type) => {
    setAuthType(type);
    setIsAuthOpen(true);
  };

  const closeAuth = () => {
    setIsAuthOpen(false);
  };

  return (
    <div className="min-h-screen text-white bg-[#c8ebf2]">

      {/* NAVBAR */}
      <Navbar onOpenAuth={openAuth} />

      {/* HERO */}
      <Hero onOpenAuth={openAuth} />

      {/* ================= HOW IT WORKS ================= */}
      <section className="py-32 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-sky-900 mb-20">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-12">
            <StepCard
              step="01"
              title="Request Interview"
              desc="Choose your domain and prefersky time slot to start practicing."
            />
            <StepCard
              step="02"
              title="Conduct Interviews"
              desc="Give interviews to peers and earn cskyits in return."
            />
            <StepCard
              step="03"
              title="Get Feedback"
              desc="Receive detailed ratings and actionable feedback."
            />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <Features />

      {/* CTA */}
      <CTA onOpenAuth={openAuth} />

      {/* FOOTER */}
      <Footer />

      {/* AUTH MODAL (FIXED PROPERLY) */}
      <AuthModal
        isOpen={isAuthOpen}
        type={authType}
        closeModal={closeAuth}
      />
    </div>
  );
};

/* ================= STEP CARD ================= */

const StepCard = ({ step, title, desc }) => (
  <div className="bg-sky-800/5 backdrop-blur-lg p-10 rounded-2xl border border-white/10 hover:border-sky-500/40 transition-all duration-300 hover:scale-[1.03]">

    <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-sky-600/20 to-purple-600/20 mb-6 mx-auto">
      <span className="text-2xl font-extrabold text-sky-800">
        {step}
      </span>
    </div>

    <h3 className="text-xl font-semibold mb-4 text-sky-950">
      {title}
    </h3>

    <p className="text-gray-400 font-semibold text-sm leading-relaxed">
      {desc}
    </p>
  </div>
);

export default Home;