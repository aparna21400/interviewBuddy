<<<<<<< HEAD
 import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home.jsx';

import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';

import Matches from './components/Dashboard/Matches.jsx';

import Credits from './components/Dashboard/Credits.jsx';

import Schedule from './components/Dashboard/Schedule.jsx';



function App() {

  return (

    <Routes>

      {/* 1. Landing Page - Should ONLY show Home component */}

      <Route path="/" element={<Home />} />

     

      {/* 2. Dashboard Section */}

      <Route path="/dashboard" element={<DashboardLayout />}>

        {/* This shows when you are at exactly /dashboard */}

        <Route index element={<div className="p-8"><h1>Dashboard Overview</h1></div>} />

       

        {/* This shows ONLY when you are at /dashboard/matches */}

        <Route path="matches" element={<Matches />} />

        {/* /dashboard/credits */}

        <Route path="credits" element={<Credits />} />

        <Route path="schedule" element={<Schedule />} />

       

        {/* Other Tabs */}

        <Route path="settings" element={<div className="p-8"><h1>Settings</h1></div>} />

      </Route>

    </Routes>

  );

}



=======
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';
import Matches from './components/Dashboard/Matches.jsx';
import Credits from './components/Dashboard/Credits.jsx';
import Schedule from './components/Dashboard/Schedule.jsx';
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

>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
export default App;