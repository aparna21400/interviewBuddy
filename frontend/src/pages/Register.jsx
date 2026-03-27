import React from 'react';
import AuthModal from '../components/AuthModal';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();

  // const Dashboard = () => {
  //   const [profile, setProfile] = useState(null);

    useEffect(() => {
      const fetchProfile = async () => {
        try {
          const data = await ApiClient.getProfile();
          setProfile(data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchProfile();
    }, []);
    return (
      <div className="min-h-screen ">
        <AuthModal
          isOpen={true}
          onClose={() => navigate('/')}
          type="register"
        />
      </div>
    );
  };

export default Register;