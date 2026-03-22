<<<<<<< HEAD
function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-blue-600">
          Register
        </h2>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full mt-6 p-3 border rounded-lg"
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full mt-4 p-3 border rounded-lg"
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mt-4 p-3 border rounded-lg"
        />

        <button className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">
          Create Account
        </button>
      </div>
    </div>
  );
}
=======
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
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb

export default Register;