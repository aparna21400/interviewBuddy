import React from 'react';
import { Video } from 'lucide-react';

const Navbar = ({ onOpenAuth }) => {
  return (
    <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto bg-transparent relative z-20">
      <div className="flex items-center gap-2">
        <div className="bg-red-600 p-1.5 rounded-lg">
          <Video size={20} className="text-white fill-current" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">PeerInterview</span>
      </div>
      <div className="flex items-center gap-6">
        <button 
          onClick={() => onOpenAuth('login')}
          className="text-gray-300 hover:text-white font-medium transition-colors"
        >
          Login
        </button>
        <button 
          onClick={() => onOpenAuth('register')}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-bold transition-all active:scale-95"
        >
          Sign Up
        </button>
      </div>
    </nav>
  );
};

export default Navbar;