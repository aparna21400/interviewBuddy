import React, { useState } from "react";
import Navbar from "../layout/Navbar";
import Hero from "../layout/hero";
import Features from "../layout/Features";
import CTA from "../layout/CTA";
import Footer from "../layout/Footer";
// import AuthModal from "../layout/AuthModal";
import { useNavigate } from "react-router-dom";
// const Home = () => {
//   const [isAuthOpen, setIsAuthOpen] = useState(false);
//   const [authType, setAuthType] = useState("login");

//   const openAuth = (type) => {
//     const navigate = useNavigate(); // YOU CAN NOT USE THE USENAVIGATE HOOK INSIDE OTHER FUNCTION
//     navigate("/login");
//   };

const Home = () => {
  const navigate = useNavigate();

  const openAuth = (type) => {
    navigate(type === "login" ? "/login" : "/register");
  };
  return (
    <div className="min-h-screen text-white bg-[#c8ebf2]">

      {/* NAVBAR */}
      <Navbar onOpenAuth={openAuth} />

      {/* HERO */}
      <Hero onOpenAuth={openAuth} />

      {/* ================= HOW IT WORKS ================= */}
      <section className="py-32 border-t border-zinc-800/40">
        <div className="px-6 mx-auto text-center max-w-7xl">
          <h2 className="mb-20 text-4xl font-bold md:text-5xl text-sky-900">
            How It Works
          </h2>

          <div className="grid gap-12 md:grid-cols-3">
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
      {/* <AuthModal
        isOpen={openAuth}
        type={authType}
        closeModal={closeAuth}
      /> */}
    </div>
  );
};

/* ================= STEP CARD ================= */

const StepCard = ({ step, title, desc }) => (
  <div className="bg-sky-800/5 backdrop-blur-lg p-10 rounded-2xl border border-white/10 hover:border-sky-500/40 transition-all duration-300 hover:scale-[1.03]">

    <div className="flex items-center justify-center mx-auto mb-6 w-14 h-14 rounded-xl bg-gradient-to-br from-sky-600/20 to-purple-600/20">
      <span className="text-2xl font-extrabold text-sky-800">
        {step}
      </span>
    </div>

    <h3 className="mb-4 text-xl font-semibold text-sky-950">
      {title}
    </h3>

    <p className="text-sm font-semibold leading-relaxed text-gray-400">
      {desc}
    </p>
  </div>
);

export default Home;