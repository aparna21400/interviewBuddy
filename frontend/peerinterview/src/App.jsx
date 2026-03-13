import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';
import Matches from './components/Dashboard/Matches.jsx';
import Credits from './components/Dashboard/Credits.jsx';
import Schedule from './components/Dashboard/Schedule.jsx';

// 1. ADD THIS IMPORT (Make sure the path matches your folder)
import Profile from './components/Dashboard/Profile.jsx'; 

function App() {
  return (
    <Routes>
      {/* 2. FIXED: Each page needs a unique path */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 3. Dashboard Section */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<div className="p-8"><h1>Dashboard Overview</h1></div>} />
        
        {/* ADD THIS ROUTE HERE: This connects your Setup Profile button */}
        <Route path="profile" element={<Profile />} /> 

        <Route path="matches" element={<Matches />} />
        <Route path="credits" element={<Credits />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="settings" element={<div className="p-8"><h1>Settings</h1></div>} />
      </Route>
    </Routes>
  );
}

export default App;