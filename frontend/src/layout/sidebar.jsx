import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, Calendar, UserPlus,
  Coins, MessageSquare, Settings, ChevronLeft
} from "lucide-react";
import { useState } from "react";
import logo from "../assets/logo.png";
const Sidebar = ({ user }) => {
  // Logic: If user exists and has a name, use it. Otherwise, we show the setup button.
  const displayName = user?.displayName || user?.name || "";
  const hasProfile = !!displayName;
  const displayUni = user?.university;
  const [collapsed, setCollapsed] = useState(false); 
  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", path: "/dashboard" },
    { icon: <Users size={20} />, label: "Matches", path: "/dashboard/matches" },
    { icon: <Calendar size={20} />, label: "Schedule", path: "/dashboard/schedule" },
    { icon: <Coins size={20} />, label: "Credits", path: "/dashboard/credits" },
    { icon: <MessageSquare size={20} />, label: "Feedback", path: "/dashboard/feedback" },
    { icon: <Settings size={20} />, label: "Settings", path: "/dashboard/settings" },
  ];

  return (
    <aside className="w-64 h-screen bg-gradient-to-b from-[#021B4E] via-[#032B8C] to-[#021B4E] border-r border-white/10 flex flex-col fixed left-0 top-0 z-20">
      {/* Logo Section */}
      <div className="p-6 mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
          {/* <div className="w12 h-12 bg-[#2cc6b3] rounded-xl flex items-center justify-center shadow-lg shadow-[#2cc6b3]/20">
  <img src="{logo}" alt="Logo" className="h-4 w-auto object-contain" />
</div> */}
          PeerInterview
        </div>

        {/* Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full border bg-white flex items-center justify-center"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-2 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            end={item.path === "/dashboard"}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group
              ${isActive ? "bg-gradient-to-r from-[#0F6BFF] to-[#12B5FF]text-white font-extrabold shadow-sm" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"}
            `}
          >
            <span className="transition-colors">{item.icon}</span>
            <span className="text-[14px] tracking-tight">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-gray-100 mt-auto">

        {!hasProfile ? (
          <NavLink to="/dashboard/profile">
            <div className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-white font-bold bg-gradient-to-r from-teal-400 to-blue-500 hover:scale-105 transition-all">
              <UserPlus size={18} />
              {!collapsed && <span>Setup Profile</span>}
            </div>
          </NavLink>
        ) : (
          /* STATE B: The Profile Pill (Your Shared UI) */
          <NavLink
            to="/dashboard/profile"
            className={({ isActive }) => `
              flex items-center gap-3 p-3 rounded-[24px] border transition-all
              ${isActive
                ? "bg-white border-[#2cc6b3]/20 shadow-md ring-1 ring-[#2cc6b3]/5"
                : "bg-[#f8fafb] border-gray-50 hover:bg-white hover:shadow-sm"}
            `}
          >
            <div className="relative shrink-0">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || "User")}&background=2cc6b3&color=fff&bold=true`} className="w-10 h-10 rounded-2xl object-cover shadow-sm"
                alt="UserAvatar"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#2cc6b3] border-2 border-white rounded-full"></div>
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate leading-tight">
                {displayName}
              </p>
              <p className="text-[10px] text-gray-400 font-semibold truncate uppercase tracking-tighter mt-0.5">
                {displayUni}
              </p>
            </div>
          </NavLink>
        )}

      </div>
    </aside>
  );
};

export default Sidebar;