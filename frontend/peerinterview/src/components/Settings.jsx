import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../utils/api';
import { auth } from '../components/Firebase.js';
import GoogleCalendarConnect from './GoogleCalendarConnect';

import { Eye, EyeOff, Save, Trash2, AlertCircle, Bell, Globe, Clock } from 'lucide-react';

const Settings = () => {
  const [notifications, setNotifications] = useState({ reminders: true, requests: true, ratings: true });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [preferences, setPreferences] = useState({ timezone: 'India Standard Time (IST)', language: 'English', duration: '60 minutes' });
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    apiClient.request('/settings/notifications')
      .then(res => res.success && setNotifications(res.data))

    apiClient.request('/settings/preferences')
      .then(res => res.success && setPreferences(res.data))

  }, []);

  const handlePasswordChange = (e, field) => setPasswords({ ...passwords, [field]: e.target.value });

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return setError("Passwords do not match");
    if (passwords.new.length < 6) return setError("Password too short");
    const res = await apiClient.request('/settings/password', { method: 'PUT', body: { newPassword: passwords.new, confirmPassword: passwords.confirm } })

    if (res.success) setPasswords({ current: '', new: '', confirm: '' })
    else setError(res.error)
  };

  const handlePreferenceChange = async (e, field) => {

    const newValue = e.target.value
    setPreferences({ ...preferences, [field]: newValue });

    await apiClient.request('/settings/preferences', { method: 'PUT', body: { [field]: newValue } })

  }
  const handleToggle = async (field) => {

    const newValue = !notifications[field]
    setNotifications({ ...notifications, [field]: !notifications[field] });

    const res = await apiClient.request('/settings/notifications', { method: 'PUT', body: { [field]: newValue } })


    if (!res.success) setNotifications({ ...notifications, [field]: !newValue })
  }

  const handleDangerAction = async (action) => {

    if (action === 'deactivate') {
      const res = await apiClient.request('/settings/deactivate', { method: 'POST' })
      if (res.success) { await auth.signOut(); navigate('/') }
    } else if (action === 'delete') {
      const res = await apiClient.request('/settings/account', { method: 'DELETE', body: { confirmPhrase: 'DELETE' } })

      if (res.success) { await auth.signOut(); navigate('/') }
    }
  }


  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10  space-y-10">
      <Header />

      {/* Account Settingss */}
      <Card>
        <div className="flex justify-between items-center mb-6">
          <div className=" relative flex items-center max-w-7xl gap-2">
            <Globe size={20} className="text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">Account Settingss</h2>
          </div>
          <button
            onClick={() => setShowPasswords(!showPasswords)}
            className="flex items-center gap-1 text-indigo-600 font-semibold hover:underline"
          >
            {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />} {showPasswords ? 'Hide' : 'Show'} Passwords
          </button>
        </div>
        <form onSubmit={handleUpdatePassword} className="space-y-5">
          {['current', 'new', 'confirm'].map(field => (
            <div key={field}>
              <label className="block text-sm font-semibold text-gray-400 mb-1">
                {field === 'current' ? 'Current Password' : field === 'new' ? 'New Password' : 'Confirm New Password'}
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={passwords[field]}
                onChange={(e) => handlePasswordChange(e, field)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-lg border border-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition shadow-sm"
              />
            </div>
          ))}
          <button type="submit" className="mt-2 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-lg shadow-md transform transition active:scale-95">
            <Save size={18} /> Update Password
          </button>
          
        </form>
        {/* <button
            onClick={handleLogout}
            className="mt-2 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-lg shadow-md transform transition active:scale-95">

            Logout
          </button> */}
      </Card>

      {/* Notifications */}
      <Card>
        <Section title="Notification Preferences" icon={<Bell size={20} className="text-indigo-600" />}>
          <ToggleItem title="Interview reminders" desc="Get notified 30 mins before interviews" active={notifications.reminders} onToggle={() => handleToggle('reminders')} />
          <ToggleItem title="New interview requests" desc="Receive notifications for new requests" active={notifications.requests} onToggle={() => handleToggle('requests')} />
          <ToggleItem title="Ratings & feedback" desc="Receive notifications for new ratings" active={notifications.ratings} onToggle={() => handleToggle('ratings')} />
        </Section>
      </Card>

      {/* Preferences */}
      <Card>
        <Section title="Preferences" icon={<Clock size={20} className="text-indigo-600" />} grid>
          <DropdownField label="Timezone" value={preferences.timezone} options={['Pacific Time (PST)', 'India Standard Time (IST)', 'Greenwich Mean Time (GMT)']} onChange={(e) => handlePreferenceChange(e, 'timezone')} />
          <DropdownField label="Language" value={preferences.language} options={['English', 'Hindi', 'Spanish']} onChange={(e) => handlePreferenceChange(e, 'language')} />
          <DropdownField label="Duration" value={preferences.duration} options={['30 minutes', '45 minutes', '60 minutes']} onChange={(e) => handlePreferenceChange(e, 'duration')} />
        </Section>
      </Card>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4">
          Google Calendar Integration
        </h2>

        <GoogleCalendarConnect />
      </div>
      {/* Danger Zone */}
      <DangerZone handleDangerAction={handleDangerAction} />
    </div>
  );
};

// Header
const Header = () => (
  <header className="mb-6">
    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Settingss</h1>
    <p className="text-gray-500 mt-1 text-base font-medium">Manage your account preferences and security</p>
  </header>
);

// Card wrapper
const Card = ({ children }) => (
  <div className="bg-white rounded-2xl p-6 md:p-8 shadow-md hover:shadow-lg transition">
    {children}
  </div>
);

// Section wrapper
const Section = ({ children, title, icon, grid }) => (
  <div className={`${grid ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-4'}`}>
    {title && <div className="flex items-center gap-2 mb-4 text-gray-900 font-semibold text-lg">{icon}{title}</div>}
    {children}
  </div>
);

// Dropdown field
const DropdownField = ({ label, value, options, onChange }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
    <select value={value} onChange={onChange} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 font-semibold outline-none transition shadow-sm">
      {options.map(opt => <option key={opt}>{opt}</option>)}
    </select>
  </div>
);

// Toggle item
const ToggleItem = ({ title, desc, active, onToggle }) => (
  <div className="flex justify-between items-center py-2">
    <div>
      <p className="font-semibold text-gray-900">{title}</p>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
    <button onClick={onToggle} className={`relative inline-flex h-7 w-12 rounded-full transition-all duration-300 shadow-inner ${active ? 'bg-indigo-600' : 'bg-gray-300'}`}>
      <span className={`inline-block h-5 w-5 rounded-full bg-white transform transition-transform duration-300 ${active ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

// Danger Zone
const DangerZone = ({ handleDangerAction }) => (
  <div className="bg-red-50 rounded-2xl p-6 shadow-sm space-y-4">
    <div className="flex items-center gap-2">
      <AlertCircle className="text-red-600" size={24} />
      <h2 className="text-lg font-bold text-red-600 uppercase tracking-wide">Danger Zone</h2>
    </div>
    <div className="space-y-3">
      <div className="flex justify-between items-center p-4 bg-white rounded-xl border border-red-200 shadow-sm hover:shadow-md transition">
        <div>
          <p className="font-semibold text-gray-900">Deactivate account</p>
          <p className="text-sm text-gray-500">Temporarily disable your account</p>
        </div>
        <button onClick={() => handleDangerAction('deactivate')} className="px-4 py-2 bg-black border rounded-lg hover:bg-gray-50 font-semibold transition">Deactivate</button>
      </div>
      <div className="flex justify-between items-center p-4 bg-white rounded-xl border border-red-200 shadow-md hover:shadow-lg transition">
        <div>
          <p className="font-semibold text-red-600">Delete account</p>
          <p className="text-sm text-gray-500">Permanently delete your account and all data</p>
        </div>
        <button onClick={() => handleDangerAction('delete')} className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition flex items-center gap-2"><Trash2 size={16} /> Delete</button>
      </div>
    </div>
  </div>
);

export default Settings;