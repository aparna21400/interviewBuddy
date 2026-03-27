import React, { useState } from 'react';
import { Outlet } from "react-router-dom"; 
import Sidebar from "./sidebar";
import Topbar from "./Topbar";

const DashboardLayout = () => {
  const [user, setUser] = useState(null);

  return (
    <div className="flex min-h-screen bg-[#f8fafb]">
      
      <Sidebar user={user} />
      
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        
        {/* Pass user to Topbar */}
        <Topbar user={user} />
        
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            <Outlet context={[user, setUser]} /> 
          </div>
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;
