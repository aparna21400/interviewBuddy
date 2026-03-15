import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Camera, Save } from "lucide-react";

const Profile = () => {
  const [user, setUser] = useOutletContext();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    country: "",
    cityState: "",
    postalCode: "",
    taxId: "",
  });

  const [profileImage, setProfileImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "firstName" || name === "lastName") {
      const first = name === "firstName" ? value : formData.firstName;
      const last = name === "lastName" ? value : formData.lastName;

      setUser({ ...user, name: `${first} ${last}`.trim() });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
    }
  };

  const inputStyle =
    "w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-slate-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 py-10">
      <div className="max-w-4xl mx-auto p-8 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

          <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white font-medium rounded-xl transition shadow-md active:scale-95 text-sm">
            <Save size={16} /> Save Changes
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-slate-100 shadow-lg flex items-center gap-8">

          {/* Avatar */}
          <div className="relative group">

            <div className="w-28 h-28 rounded-full p-[3px] bg-gradient-to-tr from-indigo-500 to-pink-500">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">

                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-slate-400">?</span>
                )}

              </div>
            </div>

            {/* Upload Button */}
            <label className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full text-white border-4 border-white cursor-pointer hover:scale-110 transition">
              <Camera size={16} />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

          </div>

          {/* Name + Bio */}
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              {formData.firstName || formData.lastName
                ? `${formData.firstName} ${formData.lastName}`
                : "Your Name"}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {formData.bio || "e.g. Product Manager"}
            </p>
          </div>
        </div>

        {/* Personal Info */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-10 border border-slate-100 shadow-lg space-y-8">

          <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider border-l-4 border-indigo-600 pl-4">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: "First Name", name: "firstName", placeholder: "John" },
              { label: "Last Name", name: "lastName", placeholder: "Doe" },
              { label: "Email Address", name: "email", placeholder: "john@email.com" },
              { label: "Phone", name: "phone", placeholder: "9876543210" },
              { label: "Bio", name: "bio", placeholder: "Team Manager" },
            ].map((field) => (
              <div key={field.name} className="space-y-2">

                <label className="text-xs font-medium text-slate-500">
                  {field.label}
                </label>

                <input
                  type="text"
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Address */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-10 border border-slate-100 shadow-lg space-y-8">

          <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider border-l-4 border-indigo-600 pl-4">
            Address
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: "Country", name: "country", placeholder: "India" },
              { label: "City / State", name: "cityState", placeholder: "Delhi" },
              { label: "Postal Code", name: "postalCode", placeholder: "110001" },
              { label: "Tax ID", name: "taxId", placeholder: "AB1234567" },
            ].map((field) => (
              <div key={field.name} className="space-y-2">

                <label className="text-xs font-medium text-slate-500">
                  {field.label}
                </label>

                <input
                  type="text"
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;