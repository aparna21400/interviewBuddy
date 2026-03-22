import React, { useState } from 'react';
import { useOutletContext } from "react-router-dom";
import { Camera, Save, MapPin, Globe, CreditCard } from 'lucide-react';

const Profile = () => {
  const [user, setUser] = useOutletContext();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    country: "",
    cityState: "",
    postalCode: "",
    taxId: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Syncs the global user state for the sidebar name
    if (name === "firstName" || name === "lastName") {
      const first = name === "firstName" ? value : formData.firstName;
      const last = name === "lastName" ? value : formData.lastName;
      setUser({ ...user, name: `${first} ${last}`.trim() });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-[#0f172a]">My Profile</h1>
        <button className="flex items-center gap-2 px-6 py-3 bg-[#0f172a] hover:bg-pink-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-pink-500/20 active:scale-95 text-xs uppercase tracking-widest">
          <Save size={16} /> Save Changes
        </button>
      </div>

      {/* 1. Profile Header */}
      <div className="bg-white rounded-[35px] p-8 border border-slate-50 shadow-sm flex items-center gap-8">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-[#0f172a] rounded-full blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
          <div className="relative w-28 h-28 rounded-full border-4 border-white bg-slate-50 flex items-center justify-center overflow-hidden">
             <span className="text-3xl font-black text-[#0f172a]/20">?</span>
          </div>
          <button className="absolute bottom-1 right-1 bg-pink-500 p-2.5 rounded-full text-white border-4 border-white shadow-lg hover:scale-110 transition-transform">
            <Camera size={16} />
          </button>
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-[#0f172a] tracking-tight">
            {formData.firstName || formData.lastName ? `${formData.firstName} ${formData.lastName}` : "Your Name"}
          </h2>
          <p className="text-pink-500 font-bold text-sm uppercase tracking-wider italic">
            {formData.bio || "e.g. Team Manager"}
          </p>
        </div>
      </div>

      {/* 2. Personal Information Section */}
      <div className="bg-white rounded-[35px] p-10 border border-slate-50 shadow-sm space-y-10">
        <h3 className="text-sm font-black text-[#0f172a] uppercase tracking-[0.25em] border-l-4 border-pink-500 pl-4">Personal Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {[
            { label: "First Name", name: "firstName", placeholder: "e.g. John" },
            { label: "Last Name", name: "lastName", placeholder: "e.g. Doe" },
            { label: "Email Address", name: "email", placeholder: "e.g. John51doe@gmail.com" },
            { label: "Phone", name: "phone", placeholder: "e.g. 78468*****" },
            { label: "Bio", name: "bio", placeholder: "e.g. Team Manager" }
          ].map((field) => (
            <div key={field.name} className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
              <input 
                type="text"
                name={field.name}
                placeholder={field.placeholder}
                value={formData[field.name]}
                onChange={handleChange}
                className="w-full p-4 bg-[#f8fafb] border border-transparent rounded-2xl text-sm font-bold text-[#0f172a] outline-none focus:border-pink-200 focus:bg-white focus:ring-4 focus:ring-pink-500/5 transition-all placeholder:text-slate-300"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Address Section */}
      <div className="bg-white rounded-[35px] p-10 border border-slate-50 shadow-sm space-y-10">
        <h3 className="text-sm font-black text-[#0f172a] uppercase tracking-[0.25em] border-l-4 border-pink-500 pl-4">Address</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {[
            { label: "Country", name: "country", placeholder: "e.g. United Kingdom" },
            { label: "City / State", name: "cityState", placeholder: "e.g. Leeds, East London" },
            { label: "Postal Code", name: "postalCode", placeholder: "e.g. ERT 2354" },
            { label: "TAX ID", name: "taxId", placeholder: "e.g. AS45645756" }
          ].map((field) => (
            <div key={field.name} className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
              <input 
                type="text"
                name={field.name}
                placeholder={field.placeholder}
                value={formData[field.name]}
                onChange={handleChange}
                className="w-full p-4 bg-[#f8fafb] border border-transparent rounded-2xl text-sm font-bold text-[#0f172a] outline-none focus:border-pink-200 focus:bg-white focus:ring-4 focus:ring-pink-500/5 transition-all placeholder:text-slate-300"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;