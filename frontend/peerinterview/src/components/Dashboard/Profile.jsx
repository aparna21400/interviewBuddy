import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { Camera, Save } from "lucide-react";
import api from "../../utils/api";

const Profile = () => {
  const [user, setUser] = useOutletContext() || [null, () => { }];
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    role: user?.role || 'requester',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: '',
        lastName: '',
        email: user.email || '',
        phone: '',
        bio: '',
        role: user.role || 'requester',
      });
    }
  }, [user]);

  const [profileImage, setProfileImage] = useState(null);

  // ✅ Skills
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  // ✅ Resume
  const [resume, setResume] = useState(null);

  // ------------------ Handlers ------------------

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

  // ✅ Image Upload with Validation
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/jpg"].includes(file.type)) {
      alert("Only JPG/JPEG images allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
      const { width, height } = img;

      if (
        !(
          (width === 512 && height === 512) ||
          (width === 1024 && height === 1024)
        )
      ) {
        alert("Image must be 512x512 or 1024x1024");
        return;
      }

      setProfileImage(img.src);
    };
  };

  // ✅ Skills
  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  // ✅ Resume Upload
  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Only PDF resume allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Resume must be less than 5MB");
      return;
    }

    setResume(file.name);
  };

  const inputStyle =
    "w-full p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition placeholder:text-slate-400";

  // ------------------ UI ------------------

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 py-10">
      <div className="max-w-4xl mx-auto p-8 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

          <button
            onClick={async () => {
              try {
                const payload = {};
                if (formData.role !== (user?.role || 'requester')) payload.role = formData.role;
                const updated = await api.updateProfile(payload);
                if (updated.success) {
                  setUser(updated.user);
                  alert('Profile updated!');
                }
              } catch (err) {
                alert('Update failed: ' + err.message);
              }
            }}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition shadow-md active:scale-95 text-sm"
          >
            <Save size={16} /> Save Changes
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-8 shadow-lg flex items-center gap-8">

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

            <label className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full text-white border-4 border-white cursor-pointer hover:scale-110 transition">
              <Camera size={16} />
              <input
                type="file"
                accept="image/jpeg,image/jpg"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Name */}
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
        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-8">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: "First Name", name: "firstName" },
              { label: "Last Name", name: "lastName" },
              { label: "Email", name: "email" },
              { label: "Phone", name: "phone" },
              { label: "Bio", name: "bio" },
            ].map((field) => (
              <div key={field.name} className="space-y-2">
                <label className="text-xs text-slate-500">
                  {field.label}
                </label>

                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Role Preference */}
        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Role Preference
          </h3>
          <p className="text-sm text-slate-600">Choose your preferred role for interviews</p>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer hover:border-indigo-400 transition">
              <input
                type="radio"
                name="role"
                value="requester"
                checked={formData.role === 'requester'}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600"
              />
              <span className="font-medium">Candidate / Request Interview</span>
            </label>
            <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer hover:border-indigo-400 transition">
              <input
                type="radio"
                name="role"
                value="interviewer"
                checked={formData.role === 'interviewer'}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600"
              />
              <span className="font-medium">Interviewer / Accept Interviews</span>
            </label>
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Skills
          </h3>

          <div className="flex gap-3">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Add a skill"
              className={inputStyle}
              onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
            />

            <button
              onClick={handleAddSkill}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {skills.map((skill, i) => (
              <div
                key={i}
                className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full flex items-center gap-2 text-sm"
              >
                {skill}
                <button onClick={() => handleRemoveSkill(skill)}>✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* Resume */}
        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Resume
          </h3>

          <label className="flex justify-center items-center border-2 border-dashed border-slate-300 p-6 rounded-xl cursor-pointer hover:border-indigo-500">
            <span className="text-sm text-slate-500">
              {resume ? `Uploaded: ${resume}` : "Upload Resume (PDF, max 5MB)"}
            </span>

            <input
              type="file"
              accept="application/pdf"
              onChange={handleResumeUpload}
              className="hidden"
            />
          </label>
        </div>

      </div>
    </div>
  );
};

export default Profile;