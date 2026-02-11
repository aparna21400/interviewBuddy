import React from "react";
import { Video } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-10 py-4 border-b border-white/10">
      <div className="flex items-center gap-2 text-xl font-semibold">
        <span className="text-red-500">🎥</span>
        PeerInterview
      </div>

     
    </nav>
  );
}
