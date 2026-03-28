import React, { useState, useEffect } from 'react';
import { useOutletContext } from "react-router-dom";
import { Camera, Save, MapPin, Globe, CreditCard } from 'lucide-react';
import api from '../../utils/api';

const Profile = () => {
  const [user, setUser] = useOutletContext();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    college : "",
    country: "",
    cityState: "",
    postalCode: "",
    taxId: ""
  });
  const [allSkills, setAllSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, skillsRes, userSkillsRes] = await Promise.all([
          api.getProfile(),
          api.request('/skills', { method: 'GET' }),
          api.request('/skills/user', { method: 'GET' })
        ]);
        if (profileRes.success) {
          const profile = profileRes.user;
          const nameParts = profile.displayName.split(' ');
          setFormData({
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            email: profile.email || '',
            phone: '',
            college : profile.linkedin_url || '',
            country: '',
            cityState: profile.college || '',
            postalCode: '',
            taxId: ''
          });
        }
        if (skillsRes.success) {
          setAllSkills(skillsRes.skills);
        }
        if (userSkillsRes.success) {
          setUserSkills(userSkillsRes.skills);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  const handleSave = async () => {
    try {
      const displayName = `${formData.firstName} ${formData.lastName}`.trim();
      const res = await api.updateProfile(displayName);
      if (res.success) {
        alert('Profile updated successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleAddSkill = async (skillId) => {
    try {
      const res = await api.request('/skills/user', {
        method: 'POST',
        body: { skillId }
      });
      if (res.success) {
        const skill = allSkills.find(s => s.id === skillId);
        setUserSkills(prev => [...prev, skill]);
      }
    } catch (err) {
      alert('Failed to add skill');
    }
  };

  const handleRemoveSkill = async (skillId) => {
    try {
      const res = await api.request(`/skills/user/${skillId}`, {
        method: 'DELETE'
      });
      if (res.success) {
        setUserSkills(prev => prev.filter(s => s.id !== skillId));
      }
    } catch (err) {
      alert('Failed to remove skill');
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto p-8">Loading...</div>;
  if (error) return <div className="max-w-4xl mx-auto p-8 text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-[#0f172a]">My Profile</h1>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-[#0f172a] hover:bg-pink-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-pink-500/20 active:scale-95 text-xs uppercase tracking-widest"
        >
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
            {formData.college  || "e.g. Team Manager"}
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
            { label: "college ", name: "college ", placeholder: "e.g. IIT madras" }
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

      {/* Skills Section */}
      <div className="bg-white rounded-[35px] p-10 border border-slate-50 shadow-sm space-y-10">
        <h3 className="text-sm font-black text-[#0f172a] uppercase tracking-[0.25em] border-l-4 border-pink-500 pl-4">Skills</h3>
        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Skills</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {userSkills.map(skill => (
                <span key={skill.id} className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm flex items-center gap-1">
                  {skill.name}
                  <button onClick={() => handleRemoveSkill(skill.id)} className="text-pink-600 hover:text-pink-800">×</button>
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Add Skills</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {allSkills.filter(skill => !userSkills.some(us => us.id === skill.id)).map(skill => (
                <button
                  key={skill.id}
                  onClick={() => handleAddSkill(skill.id)}
                  className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm hover:bg-pink-100 hover:text-pink-800"
                >
                  + {skill.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;