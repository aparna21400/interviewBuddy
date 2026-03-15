import React from 'react';
import AuthModal from '../components/AuthModal';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  // This renders the modal full-screen as its own page
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <AuthModal 
        isOpen={true} 
        onClose={() => navigate('/')} 
        type="login" 
      />
    </div>
  );
};

export default Login;