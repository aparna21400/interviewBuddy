import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./sidebar";
import Topbar from "./Topbar";

const DashboardLayout = () => {
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="relative flex min-h-screen bg-[#dde4eb] overflow-hidden">
      
      {/* --- 1. THE "SHADE" LAYER (Mesh Gradients) --- */}
      {/* This creates the colorful background atmosphere from the image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Top-Left Teal Glow */}
        <div className="absolute -top-[10%] -left-[10%] w-[600px] h-[600px] bg-teal-400/20 rounded-full blur-[120px]" />
        
        {/* Center Blue Pop */}
        <div className="absolute top-[20%] left-[30%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] animate-pulse" />
        
        {/* Bottom-Right Indigo/Purple Shade (The "Deep" part of the image) */}
        <div className="absolute -bottom-[10%] -right-[5%] w-[800px] h-[800px] bg-indigo-500/20 rounded-full blur-[150px]" />
      </div>

      {/* --- 2. SIDEBAR --- */}
      <div className="relative z-30">
        <Sidebar
          user={user}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />
      </div>

      {/* --- 3. MAIN CONTENT --- */}
      <div
        className={`
          relative z-10 flex-1 flex flex-col h-screen overflow-hidden
          transition-all duration-300 ease-in-out
          ${collapsed ? "ml-20" : "ml-64"}
        `}
      >
        {/* Topbar */}
        <div className="relative z-20">
          <Topbar user={user} />
        </div>

        {/* Scrollable Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar relative z-10 bg-gradient-to-br from-[#EEF4FF] via-[#F7FAFF] to-[#EAF2FF]">
          <div className="max-w-7xl mx-auto">
            
            {/* --- 4. THE FLOATING PANEL (POPUP EFFECT) --- */}
            {/* Uses arbitrary shadow values for that extra-deep 'lift' */}
            <div className="
              bg-white/60 
              backdrop-blur-3xl 
              border border-white/70 
              rounded-[3rem] 
              /* Layered Shadow: 1st for the deep lift, 2nd for the sharp edge */
              shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12),0_30px_60px_-30px_rgba(0,0,0,0.15)] 
              p-2 md:p-8 
              min-h-[85vh]
              transition-all
            ">
              <Outlet context={[user, setUser]} />
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;