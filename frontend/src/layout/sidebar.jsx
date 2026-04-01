import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, Calendar, UserPlus,
  Coins, MessageSquare, Settings, ChevronLeft, ChevronRight
} from "lucide-react";
import logo from "../assets/logo.png";
const Sidebar = ({ user }) => {
  const hasProfile = user && user.name;
  const displayName = user?.name;
  const displayUni = user?.university;

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Matches", path: "/dashboard/matches" },
    { icon: Calendar, label: "Schedule", path: "/dashboard/schedule" },
    { icon: Coins, label: "Credits", path: "/dashboard/credits" },
    { icon: MessageSquare, label: "Feedback", path: "/dashboard/feedback" },
    { icon: Settings, label: "Settings", path: "/dashboard/settings" },
  ];

  return (
    <aside className="w-64 h-screen bg-[#c8ebf2] border-r border-gray-100 flex flex-col fixed left-0 top-0 z-20">
      {/* Logo Section */}
      <div className="p-6 mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-800 font-bold text-xl tracking-tight">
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

      {/* Navigation */}
      <nav className="flex-1 px-2 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink key={item.label} to={item.path} end={item.path === "/dashboard"}>
              {({ isActive }) => (
                <div
                  className={`relative flex items-center ${collapsed ? "justify-center" : "gap-3"} px-4 py-3 rounded-2xl transition-all duration-300 group
                  ${
                    isActive
                      ? "bg-gradient-to-r from-teal-50 via-cyan-50 to-blue-50 shadow-md"
                      : "text-gray-500 hover:bg-gradient-to-r hover:from-teal-50 hover:to-blue-50 hover:shadow-md"
                  }`}
                >

                  {/* Active Indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-teal-400 to-blue-500"></div>
                  )}

                  <Icon
                    size={20}
                    className={isActive ? "text-teal-500" : "text-gray-400 group-hover:text-teal-500"}
                  />

                  {!collapsed && (
                    <span className={isActive ? "text-gray-800 font-medium" : "text-gray-500"}>
                      {item.label}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          );
        })}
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
          <NavLink to="/dashboard/profile">
            {({ isActive }) => (
              <div className={`relative flex items-center ${collapsed ? "justify-center" : "gap-3"} p-3 rounded-2xl transition-all
              ${
                isActive
                  ? "bg-gradient-to-r from-teal-50 to-blue-50 shadow-md"
                  : "bg-[#f8fafb] hover:bg-gray-100"
              }`}>

                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-teal-400 to-blue-500"></div>
                )}

                <img
                  src={`https://ui-avatars.com/api/?name=${displayName?.replace(" ", "+")}`}
                  className="w-10 h-10 rounded-xl"
                  alt="User"
                />

                {!collapsed && (
                  <div>
                    <p className="text-sm font-bold text-gray-800">{displayName}</p>
                    <p className="text-xs text-gray-400">{displayUni}</p>
                  </div>
                )}
              </div>
            )}
          </NavLink>
        )}

      </div>
    </aside>
  );
};

export default Sidebar;