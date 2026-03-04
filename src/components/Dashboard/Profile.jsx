 import React, { useState } from 'react';

import { useOutletContext } from "react-router-dom"; // Essential for the sidebar sync

import { User, Mail, GraduationCap, MapPin, Edit3, Camera, Save } from "lucide-react";



const Profile = () => {

  // 1. Grab the shared user state from DashboardLayout context

  const [user, setUser] = useOutletContext();

 

  // Local state for toggling edit mode

  const [isEditing, setIsEditing] = useState(false);



  // 2. Functional handler to update the global state

  const handleUpdate = (field, value) => {

    setUser(prev => ({

      ...prev,

      [field]: value

    }));

  };



  return (

    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">

     

      {/* Profile Header Card */}

      <div className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm relative overflow-hidden">

        <div className="relative flex flex-col md:flex-row items-center gap-8">

          {/* Avatar Section */}

          <div className="relative group">

            <div className="w-32 h-32 bg-gray-100 rounded-[40px] overflow-hidden border-4 border-white shadow-xl">

              <img

                src={`https://ui-avatars.com/api/?name=${user.name.replace(" ", "+")}&background=2cc6b3&color=fff`}

                alt="Profile"

                className="w-full h-full object-cover"

              />

            </div>

            <button className="absolute bottom-1 right-1 p-2 bg-[#2cc6b3] text-white rounded-2xl shadow-lg hover:scale-110 transition-transform">

              <Camera size={18} />

            </button>

          </div>



          {/* User Basic Info */}

          <div className="flex-1 text-center md:text-left">

            <h2 className="text-3xl font-black text-gray-800 tracking-tight">{user.name}</h2>

            <p className="text-[#2cc6b3] font-bold mt-1">{user.role || "Computer Science Senior"}</p>

            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4 text-gray-400 font-medium text-sm">

              <span className="flex items-center gap-1.5"><GraduationCap size={16} /> {user.university}</span>

              <span className="flex items-center gap-1.5"><MapPin size={16} /> Palo Alto, CA</span>

            </div>

          </div>



          <button

            onClick={() => setIsEditing(!isEditing)}

            className={`px-6 py-3 font-bold rounded-2xl transition-all flex items-center gap-2 ${

              isEditing ? "bg-[#2cc6b3] text-white shadow-lg" : "bg-[#f8fafb] text-gray-600 hover:bg-gray-100"

            }`}

          >

            {isEditing ? <><Save size={18} /> Save Changes</> : <><Edit3 size={18} /> Edit Profile</>}

          </button>

        </div>

      </div>



      {/* Account Details Form */}

      <div className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm">

        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">

          <User size={20} className="text-[#2cc6b3]" /> Personal Information

        </h3>

       

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Full Name Input - Syncs with Sidebar */}

          <div className="space-y-2">

            <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-1">Full Name</label>

            <div className="relative">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"><User size={16}/></span>

              <input

                disabled={!isEditing}

                value={user.name}

                onChange={(e) => handleUpdate("name", e.target.value)}

                className="w-full pl-11 pr-4 py-3.5 bg-[#f8fafb] border-0 rounded-2xl text-sm font-semibold text-gray-700 focus:ring-2 focus:ring-[#2cc6b3]/20 outline-none disabled:opacity-70 transition-all"

              />

            </div>

          </div>



          {/* University Input - Syncs with Sidebar */}

          <div className="space-y-2">

            <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-1">University</label>

            <div className="relative">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"><GraduationCap size={16}/></span>

              <input

                disabled={!isEditing}

                value={user.university}

                onChange={(e) => handleUpdate("university", e.target.value)}

                className="w-full pl-11 pr-4 py-3.5 bg-[#f8fafb] border-0 rounded-2xl text-sm font-semibold text-gray-700 focus:ring-2 focus:ring-[#2cc6b3]/20 outline-none disabled:opacity-70 transition-all"

              />

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};



export default Profile;