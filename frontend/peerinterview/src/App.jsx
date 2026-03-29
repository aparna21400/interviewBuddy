import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Settings from './components/Settings.jsx';
import DashboardLayout from './components/Dashboard/DashboardLayout.jsx';
import Matches from './components/Dashboard/Matches.jsx';
import Credits from './components/Dashboard/Credits.jsx';
import Schedule from './components/Dashboard/Schedule.jsx';
import Profile from './components/Dashboard/Profile.jsx';
import Feedback from './components/Feedback.jsx';
// import Dashboard from './components/Dashboard/DashboardMain.jsx';
// import PrivateRoute from './components/PrivateRoute.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {/* <Route element={<PrivateRoute />}> */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          {/* <Route path="dashboardMain" element={<Dashboard />} /> */}

          <Route path="profile" element={<Profile />} />

          <Route path="matches" element={<Matches />} />
          <Route path="credits" element={<Credits />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="feedback" element={<Feedback />} />
          < Route path="settings" element={< Settings />} />
        </Route>
      {/* </Route> */}
    </Routes >

  );
}

export default App;