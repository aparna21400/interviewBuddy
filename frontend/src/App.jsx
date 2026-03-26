import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Page Imports
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

// Component Imports
import Settings from './components/Settings.jsx';
import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';
import Matches from './components/Dashboard/Matches.jsx';
import Credits from './components/Dashboard/Credits.jsx';
import Schedule from './components/Dashboard/Schedule.jsx';
import Profile from './components/Dashboard/Profile.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import Feedback from './components/Dashboard/Feedback.jsx';
function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboard Protected Routes */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        {/* Redirect /dashboard to /dashboard/Dashboard */}
        <Route index element={<Navigate to="/dashboard/Dashboard" replace />} />
        
        <Route path="Dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="matches" element={<Matches />} />
        <Route path="credits" element={<Credits />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="settings" element={<Settings />} />
        <Route path="Feedback" element={<Feedback/>} />
      </Route>

     
    </Routes>
  );
}

export default App;