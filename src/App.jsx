import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';
import Matches from './components/Dashboard/Matches.jsx';
import Credits from './components/Dashboard/Credits.jsx';
import Schedule from './components/Dashboard/Schedule.jsx';
import Profile from './components/Dashboard/Profile.jsx'; 
import Dashboard from './components/Dashboard/Dashboard.jsx';
import RequestInterview from './components/Dashboard/RequestInterview.jsx';
import Settings from './components/Dashboard/Settings.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />

        <Route path="profile" element={<Profile />} /> 
        <Route path="matches" element={<Matches />} />
        <Route path="credits" element={<Credits />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="request-interview" element={<RequestInterview />} />

        
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;