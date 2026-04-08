import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Page Imports
import Home from './src/pages/Home.jsx';
import Login from './src/pages/Login.jsx';
import Register from './src/pages/Register.jsx';

// Component Imports
import Settings from './src/components/Dashboard/Settings.jsx';
import DashboardLayout from '@/layout/DashboardLayout.jsx';
import Matches from './src/components/Dashboard/Matches.jsx';
import Credits from './src/components/Dashboard/Credits.jsx';
import Schedule from './src/components/Dashboard/Schedule.jsx';
import Profile from './src/components/Dashboard/Profile.jsx';
import Dashboard from './src/layout/DashboardMain.jsx';
import Feedback from './src/components/Dashboard/Feedback.jsx';
import PrivateRoute from './src/layout/PrivateRoute.jsx';
function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboard Protected Routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          {/* Redirect /dashboard to /dashboard/Dashboard */}
          <Route index element={<Navigate to="/dashboard/Dashboard" replace />} />

          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="matches" element={<Matches />} />
          <Route path="credits" element={<Credits />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="settings" element={<Settings />} />
          <Route path="Feedback" element={<Feedback />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;