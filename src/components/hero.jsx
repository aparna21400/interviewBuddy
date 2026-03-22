import React from "react";
import { useNavigate } from "react-router-dom"; // Step 1: Import the hook

const Hero = ({ onOpenAuth }) => {
  const navigate = useNavigate(); // Step 2: Initialize navigate

  return (
<<<<<<< HEAD
    <section className="relative pt-32 pb-28 text-center px-6 overflow-hidden bg-black">

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 via-black to-purple-900/40"></div>
=======
    <section className="font-family-DM Sans relative pt-32 pb-28 text-center px-6 overflow-hidden bg-transparent">

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-700 to-blue-900"></div>
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb

      {/* Content Wrapper */}
      <div className="relative z-10 max-w-4xl mx-auto">

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
<<<<<<< HEAD
          <span className="bg-gradient-to-r from-red-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            Master Your Interview Skills
=======
          <span className="bg-clip-text text-[#131c59]">
            Practice interviews {" "} <br /><span className="text-white">Land the role</span>
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-300 text-lg md:text-xl mb-10 leading-relaxed">
<<<<<<< HEAD
          Practice mock interviews with peers through our reciprocal
          credit-based platform. Give interviews, earn credits, and level up your skills.
=======
          Connect with peers, give and receive mock interviews, and get honest feedback <br />All in a community built on reciprocity.
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* Step 3: Add the onClick handler to redirect */}
<<<<<<< HEAD
          <button
            className="bg-red-600 hover:bg-red-700 transition-all px-8 py-3 rounded-lg font-semibold text-white shadow-lg"
=======
          <button onClick={() => onOpenAuth("register")}
            className="bg-red-600 hover:bg-red-700 font-sans hover:-translate-y-2 duration=300 transition-all px-8 py-3 rounded-lg font-semibold text-white shadow-lg"
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
          >
            Get Started Free
          </button>

          <button
            onClick={() => onOpenAuth("login")}
<<<<<<< HEAD
            className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all px-8 py-3 rounded-lg font-semibold text-white"
          >
            Sign In
=======
            className="bg-white/10 backdrop-blur-md border hover:border-white/20 font-sans transition-all px-8 py-3 rounded-lg font-semibold text-white"
          >
            I have an Account
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
          </button>

        </div>
      </div>
    </section>
  );
};

export default Hero;