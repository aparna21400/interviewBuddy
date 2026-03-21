import React from 'react';
import logo from "../assets/logo.png";
const Navbar = ({ onOpenAuth }) => {
  return (
    <nav className="flex items-center justify-between px-6 py-4 max-w-full mx-auto bg-sky-950 relative z-20">
      <div className="flex items-center gap-2">
        <div className="bg-sky-200 p-1.5 rounded-lg">
          <img src={logo} alt="Logo" className="h-8 w-auto object-contain" />
        </div>
        <span className="text-xl font-bold tracking-tight text-sky-300">InterviewBuddy</span>
      </div>
      <div className="flex items-center gap-6">
        <button
          onClick={() => onOpenAuth('login')}
          className="text-sky-300 hover:text-sky-500 font-extrabold font-sans transition-colors"
        >
          Login
        </button>
        <button
          onClick={() => onOpenAuth('register')}
          className="bg-red-600 hover:bg-red-800 text-white px-5 py-2 rounded-lg font-bold font-sans hover:-translate-y-2 duration=300 transition-all active:scale-95"
        >
          Sign Up Free
        </button>
      </div>
    </nav>
  );
};

export default Navbar;