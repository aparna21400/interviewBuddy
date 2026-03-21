import React, { useState } from 'react';
import { Outlet } from "react-router-dom"; 
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const DashboardLayout = () => {
  const [user, setUser] = useState(null);
  return (
    // 1. Updated Background to #f8fafb for that soft-UI look
    <div className="flex min-h-screen bg-[#ebf8ff]">
      
      {/* 2. Fixed Sidebar: Ensure Sidebar.jsx has 'fixed w-64' */}
      <Sidebar user={user} />
      
      {/* 3. Content Area: ml-64 matches the sidebar width */}
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        
        {/* 4. Topbar stays at the top */}
        <Topbar />
        
        {/* 5. Scrollable Main: Only the content moves, not the sidebar or topbar */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            <Outlet context={[user, setUser]}/> 
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;