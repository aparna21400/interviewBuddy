import { NavLink } from "react-router-dom";

import {

  LayoutDashboard, Users, Calendar,

  Coins, MessageSquare, Settings, ChevronLeft

} from "lucide-react";



// 1. Pass 'user' as a prop to make it dynamic

const Sidebar = ({ user }) => {

  // Fallback to default values if no user prop is provided yet

  const displayName = user?.name || "Sarah Anderson";

  const displayUni = user?.university || "Stanford University";



  const menuItems = [

    { icon: <LayoutDashboard size={20}/>, label: "Dashboard", path: "/dashboard" },

    { icon: <Users size={20}/>, label: "Matches", path: "/dashboard/matches" },

    { icon: <Calendar size={20}/>, label: "Schedule", path: "/dashboard/schedule" },

    { icon: <Coins size={20}/>, label: "Credits", path: "/dashboard/credits" },

    { icon: <MessageSquare size={20}/>, label: "Feedback", path: "/dashboard/feedback" },

    { icon: <Settings size={20}/>, label: "Settings", path: "/dashboard/settings" },

  ];



  return (

    <aside className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 z-20">

      {/* Logo Section */}

      <div className="p-6 mb-2 flex items-center justify-between">

        <div className="flex items-center gap-2 text-gray-800 font-bold text-xl tracking-tight">

          <div className="w-9 h-9 bg-[#2cc6b3] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#2cc6b3]/20">

            <span className="text-lg">✨</span>

          </div>

          InterviewBuddy

        </div>

        <button className="w-6 h-6 border border-gray-100 rounded-full flex items-center justify-center text-gray-300 hover:text-gray-500 bg-white absolute -right-3 top-20 shadow-sm">

          <ChevronLeft size={14} />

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

              ${isActive

                ? "bg-[#e6f6f4] text-[#2cc6b3] font-bold shadow-sm"

                : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"}

            `}

          >

            <span className="transition-colors">{item.icon}</span>

            <span className="text-[14px] tracking-tight">{item.label}</span>

          </NavLink>

        ))}

      </nav>



      {/* 2. Functional User Profile Section */}

      <div className="p-4 border-t border-gray-50">

        <NavLink

          to="/dashboard/settings"

          className={({ isActive }) => `

            flex items-center gap-3 p-3 rounded-[24px] border transition-all

            ${isActive

              ? "bg-white border-[#2cc6b3]/20 shadow-md"

              : "bg-[#f8fafb] border-gray-50 hover:bg-white hover:shadow-sm"}

          `}

        >

          <div className="relative shrink-0">

            <img

              // Generate dynamic avatar based on the current name state

              src={`https://ui-avatars.com/api/?name=${displayName.replace(" ", "+")}&background=2cc6b3&color=fff`}

              className="w-10 h-10 rounded-2xl object-cover shadow-sm"

              alt="UserAvatar"

            />

            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#2cc6b3] border-2 border-white rounded-full"></div>

          </div>

          <div className="overflow-hidden">

            <p className="text-sm font-bold text-gray-800 truncate leading-tight">

              {displayName}

            </p>

            <p className="text-[10px] text-gray-400 font-semibold truncate uppercase tracking-tighter mt-0.5">

              {displayUni}

            </p>

          </div>

        </NavLink>

      </div>

    </aside>

  );

};



export default Sidebar;