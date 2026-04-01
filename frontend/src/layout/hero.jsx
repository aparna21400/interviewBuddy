import React from "react";
import { useNavigate } from "react-router-dom";

const Hero = ({ onOpenAuth }) => {
  const navigate = useNavigate(); // (kept, but optional)

  return (
    <section className="font-family-DM Sans relative pt-32 pb-28 text-center px-6 overflow-hidden bg-transparent">

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-700 to-blue-900"></div>

      {/* Content Wrapper */}
      <div className="relative z-10 max-w-4xl mx-auto">

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
          <span className="text-[#131c59]">
            Practice interviews <br />
            <span className="text-white">Land the role</span>
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-300 text-lg md:text-xl mb-10 leading-relaxed">
          Connect with peers, give and receive mock interviews, and get honest feedback <br />
          All in a community built on reciprocity.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* Step 3: Add the onClick handler to redirect */}
          <button onClick={() => onOpenAuth("register")}
            className="bg-red-600 hover:bg-red-700 font-sans hover:-translate-y-2 duration=300 transition-all px-8 py-3 rounded-lg font-semibold text-white shadow-lg"
          >
            Get Started Free
          </button>

          {/* LOGIN (same logic) */}
          <button
            onClick={() => onOpenAuth("login")}
            className="bg-white/10 backdrop-blur-md border border-white/20 hover:border-white/40 font-sans transition-all px-8 py-3 rounded-lg font-semibold text-white"
          >
            I have an Account
          </button>

        </div>
      </div>
    </section>
  );
};

export default Hero;