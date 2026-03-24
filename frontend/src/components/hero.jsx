import React from "react";
import { useNavigate } from "react-router-dom"; // Step 1: Import the hook

const Hero = ({ onOpenAuth }) => {
  const navigate = useNavigate(); // Step 2: Initialize navigate

  return (
    <section className="relative pt-32 pb-28 text-center px-6 overflow-hidden bg-black">

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 via-black to-purple-900/40"></div>

      {/* Content Wrapper */}
      <div className="relative z-10 max-w-4xl mx-auto">

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
          <span className="bg-gradient-to-r from-red-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            Master Your Interview Skills
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-300 text-lg md:text-xl mb-10 leading-relaxed">
          Practice mock interviews with peers through our reciprocal
          credit-based platform. Give interviews, earn credits, and level up your skills.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* Step 3: Add the onClick handler to redirect */}
          <button
            className="bg-red-600 hover:bg-red-700 transition-all px-8 py-3 rounded-lg font-semibold text-white shadow-lg"
          >
            Get Started Free
          </button>

          <button
            onClick={() => onOpenAuth("login")}
            className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all px-8 py-3 rounded-lg font-semibold text-white"
          >
            Sign In
          </button>

        </div>
      </div>
    </section>
  );
};

export default Hero;