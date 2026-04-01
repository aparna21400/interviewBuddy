import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../lib/api';
import { auth } from '../lib/Firebase.js';
import GoogleCalendarConnect from './GoogleCalendarConnect';

import {
  Eye, EyeOff, Save, Trash2,
  AlertCircle, Bell, Globe, Clock
} from 'lucide-react';

const Settings = () => {
  const [notifications, setNotifications] = useState({ reminders: true, requests: true, ratings: true });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [preferences, setPreferences] = useState({
    timezone: 'India Standard Time (IST)',
    language: 'English',
    duration: '60 minutes'
  });
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    apiClient.request('/settings/notifications')
      .then(res => res.success && setNotifications(res.data));

    apiClient.request('/settings/preferences')
      .then(res => res.success && setPreferences(res.data));
  }, []);

  const handlePasswordChange = (e, field) =>
    setPasswords({ ...passwords, [field]: e.target.value });

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return setError("Passwords do not match");
    if (passwords.new.length < 6) return setError("Password too short");

    const res = await apiClient.request('/settings/password', {
      method: 'PUT',
      body: {
        newPassword: passwords.new,
        confirmPassword: passwords.confirm
      }
    });

    if (res.success) setPasswords({ current: '', new: '', confirm: '' });
    else setError(res.error);
  };

  const handlePreferenceChange = async (e, field) => {
    const newValue = e.target.value;
    setPreferences({ ...preferences, [field]: newValue });

    await apiClient.request('/settings/preferences', {
      method: 'PUT',
      body: { [field]: newValue }
    });
  };

  const handleToggle = async (field) => {
    const newValue = !notifications[field];
    setNotifications({ ...notifications, [field]: newValue });

    const res = await apiClient.request('/settings/notifications', {
      method: 'PUT',
      body: { [field]: newValue }
    });

    if (!res.success) {
      setNotifications({ ...notifications, [field]: !newValue });
    }
  };

  const handleDangerAction = async (action) => {
    if (action === 'deactivate') {
      const res = await apiClient.request('/settings/deactivate', { method: 'POST' });
      if (res.success) {
        await auth.signOut();
        navigate('/');
      }
    } else if (action === 'delete') {
      const res = await apiClient.request('/settings/account', {
        method: 'DELETE',
        body: { confirmPhrase: 'DELETE' }
      });

      if (res.success) {
        await auth.signOut();
        navigate('/');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight 
          bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 
          bg-clip-text text-transparent">
          Settings
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Manage your account preferences and security
        </p>
      </div>

      {/* ACCOUNT SETTINGS */}
      <Card>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Globe size={20} className="text-[#2cc6b3]" />
            <h3 className="font-bold text-gray-800">Account Settings</h3>
          </div>

          <button
            onClick={() => setShowPasswords(!showPasswords)}
            className="flex items-center gap-2 text-sm font-bold text-[#2cc6b3]"
          >
            {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPasswords ? 'Hide' : 'Show'} Passwords
          </button>
        </div>

        {/* FORM (UNCHANGED LOGIC) */}
        <form onSubmit={handleUpdatePassword} className="space-y-5">
          {['current', 'new', 'confirm'].map(field => (
            <div key={field}>
              <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-widest mb-1">
                {field === 'current'
                  ? 'Current Password'
                  : field === 'new'
                  ? 'New Password'
                  : 'Confirm Password'}
              </label>

              <input
                type={showPasswords ? 'text' : 'password'}
                value={passwords[field]}
                onChange={(e) => handlePasswordChange(e, field)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 
               bg-white text-gray-900 placeholder:text-gray-400
                focus:ring-2 focus:ring-[#2cc6b3]/20 focus:border-[#2cc6b3] 
                outline-none transition shadow-sm"
              />
            </div>
          ))}

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 
            bg-gradient-to-r from-teal-400 to-blue-500 
            text-white font-bold rounded-2xl shadow-lg 
            shadow-[#2cc6b3]/20 hover:scale-105 transition-all"
          >
            <Save size={18} />
            Update Password
          </button>
        </form>
      </Card>

      {/* NOTIFICATIONS */}
      <Card>
        <Section title="Notification Preferences" icon={<Bell size={18} className="text-[#2cc6b3]" />}>
          <ToggleItem title="Interview reminders" desc="Get notified before interviews" active={notifications.reminders} onToggle={() => handleToggle('reminders')} />
          <ToggleItem title="New requests" desc="Receive new interview requests" active={notifications.requests} onToggle={() => handleToggle('requests')} />
          <ToggleItem title="Ratings" desc="Get notified for ratings" active={notifications.ratings} onToggle={() => handleToggle('ratings')} />
        </Section>
      </Card>

      {/* PREFERENCES */}
      <Card>
        <Section title="Preferences" icon={<Clock size={18} className="text-[#2cc6b3]" />} grid>
          <DropdownField label="Timezone" value={preferences.timezone} options={['IST', 'PST', 'GMT']} onChange={(e) => handlePreferenceChange(e, 'timezone')} />
          <DropdownField label="Language" value={preferences.language} options={['English', 'Hindi']} onChange={(e) => handlePreferenceChange(e, 'language')} />
          <DropdownField label="Duration" value={preferences.duration} options={['30 minutes', '45 minutes', '60 minutes']} onChange={(e) => handlePreferenceChange(e, 'duration')} />
        </Section>
      </Card>

      {/* GOOGLE CALENDAR */}
      <Card>
        <h3 className="font-bold text-gray-800 mb-4">Google Calendar Integration</h3>
        <GoogleCalendarConnect />
      </Card>

      {/* DANGER ZONE */}
      <DangerZone handleDangerAction={handleDangerAction} />
    </div>
  );
};

/* UI COMPONENTS */

const Card = ({ children }) => (
  <div className="bg-white rounded-[32px] p-6 md:p-8 border border-gray-50 shadow-sm hover:shadow-xl transition-all">
    {children}
  </div>
);

const Section = ({ title, icon, children, grid }) => (
  <div>
    <div className="flex items-center gap-2 mb-4 font-bold text-gray-800">
      {icon} {title}
    </div>
    <div className={grid ? "grid md:grid-cols-2 gap-4" : "space-y-4"}>
      {children}
    </div>
  </div>
);

const DropdownField = ({ label, value, options, onChange }) => (
  <div>
    <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">{label}</label>
    <select
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2cc6b3]/20"
    >
      {options.map(opt => <option key={opt}>{opt}</option>)}
    </select>
  </div>
);

const ToggleItem = ({ title, desc, active, onToggle }) => (
  <div className="flex justify-between items-center py-2">
    <div>
      <p className="font-semibold text-gray-800">{title}</p>
      <p className="text-xs text-gray-400">{desc}</p>
    </div>
    <button onClick={onToggle} className={`relative inline-flex h-7 w-12 rounded-full transition-all duration-300 shadow-inner ${active ? 'bg-green-600' : 'bg-gray-300'}`}>
      <span className={`inline-block h-5 w-5 rounded-full bg-white transform transition-transform duration-300 ${active ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

const DangerZone = ({ handleDangerAction }) => (
  <div className="bg-red-50 p-6 rounded-[32px] space-y-4 border border-red-100">
    <div className="flex items-center gap-2 text-red-600 font-bold">
      <AlertCircle size={18} /> Danger Zone
     </div>
<div className="space-y-3"> 
  <div className="flex justify-between items-center p-4 bg-white rounded-xl border border-red-200 shadow-sm hover:shadow-md transition"> 
    <div> 
      <p className="font-semibold text-gray-900">Deactivate account</p>
     <p className="text-sm text-gray-500">Temporarily disable your account</p>
     </div>
     <button onClick={() => handleDangerAction('deactivate')} className="px-4 py-2 bg-black border rounded-lg hover:bg-black-50 font-semibold transition">
      Deactivate</button>
       </div>
        <div className="flex justify-between items-center p-4 bg-white rounded-xl border border-red-200 shadow-md hover:shadow-lg transition">
           <div> 
            <p className="font-semibold text-red-600">Delete account</p> 
            <p className="text-sm text-gray-500">Permanently delete your account and all data</p>
             </div> 
             <button onClick={() => handleDangerAction('delete')} className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition flex items-center gap-2">
              <Trash2 size={16} /> Delete</button>
               </div>
                </div> 
                </div> );
 export default Settings;
    
      