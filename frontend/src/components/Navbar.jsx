import React from 'react';
import logo from "../assets/logo.png";

const Navbar = ({ onOpenAuth }) => {
  return (
    <nav className="flex items-center justify-between px-6 py-4 w-full relative z-20 
    bg-gradient-to-r from-sky-400/20 via-sky-700/20 to-blue-900/20 
    backdrop-blur-md border-b border-white/10">

      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="bg-white/20 backdrop-blur-sm p-1.5 rounded-lg">
          <img src={logo} alt="Logo" className="h-8 w-auto object-contain" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">
          PeerInterview
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6">

        {/* Login */}
        <button
          onClick={() => onOpenAuth('login')}
          className="text-white/80 hover:text-white font-semibold transition-colors duration-200"
        >
          Login
        </button>

        {/* Signup */}
        <button
          onClick={() => onOpenAuth('register')}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
        >
          Sign Up Free
        </button>

      </div>
    </nav>
  );
};

export default Navbar;