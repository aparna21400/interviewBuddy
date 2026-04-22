import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { Camera, Save } from "lucide-react";
import api from "../lib/api";

const Profile = () => {
  const [user, setUser] = useOutletContext() || [null, () => { }];

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    role: user?.role || "requester",
    college: "",
    year_of_study: "",
    linkedin_url: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [resume, setResume] = useState(null);

  const [allSkills, setAllSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [canInterviewSkill, setCanInterviewSkill] = useState("");
  const [wantPracticeSkill, setWantPracticeSkill] = useState("");

  useEffect(() => {
    fetchProfileData();
    fetchSkillsData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await api.getProfile();

      if (res.success && res.user) {
        const profileUser = res.user;
        setUser(profileUser);

        const nameParts = profileUser.displayName
          ? profileUser.displayName.split(" ")
          : profileUser.name
            ? profileUser.name.split(" ")
            : [];

        setFormData({
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
          email: profileUser.email || "",
          phone: "",
          bio: "",
          role: profileUser.role || "requester",
          college: profileUser.college || "",
          year_of_study: profileUser.year_of_study || "",
          linkedin_url: profileUser.linkedin_url || "",
        });
        setProfileImage(profileUser.avatar_url || null);
        setResume(profileUser.resume_url || null);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  };

  const fetchSkillsData = async () => {
    try {
      const [allSkillsRes, userSkillsRes] = await Promise.all([
        api.request("/skills", { method: "GET" }),
        api.request("/skills/user", { method: "GET" }),
      ]);

      if (allSkillsRes.success) {
        setAllSkills(allSkillsRes.skills || []);
      }

      if (userSkillsRes.success) {
        setUserSkills(userSkillsRes.skills || []);
      }
    } catch (err) {
      console.error("Failed to load skills:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      alert("Only JPG/JPEG/PNG images allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    try {
      const res = await api.uploadAvatar(file);
      if (res.success) {
        setProfileImage(res.avatar_url);
        await fetchProfileData();
        alert("Avatar uploaded successfully!");
      }
    } catch (err) {
      alert(err?.data?.message || err?.message || "Failed to upload avatar");
    }
  };




  const handleResumeUpload = async (e) => {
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
    try {
      const res = await api.uploadResume(file);
      if (res.success) {
        setResume(res.resume_url);
        await fetchProfileData();
        alert("Resume uploaded successfully!");
      }
    } catch (err) {
      alert(err?.data?.message || err?.message || "Failed to upload resume");
    }
    // setResume(file.name);
  };

  const handleAddSkill = async (skillId, level) => {
    if (!skillId) return;

    try {
      const res = await api.request("/skills/user", {
        method: "POST",
        body: {
          skillId: Number(skillId),
          level,
        },
      });

      if (res.success) {
        await fetchSkillsData();
        if (level === "can_interview") setCanInterviewSkill("");
        if (level === "want_practice") setWantPracticeSkill("");
      }
    } catch (err) {
      alert(err?.data?.message || err?.message || "Failed to add skill");
    }
  };

  const handleRemoveSkill = async (skillId, level) => {
    try {
      const res = await api.request(`/skills/user/${skillId}/${level}`, {
        method: "DELETE",
      });

      if (res.success) {
        await fetchSkillsData();
      }
    } catch (err) {
      alert(err?.data?.message || err?.message || "Failed to remove skill");
    }
  };

  const canInterviewSkills = userSkills.filter(
    (skill) => skill.level === "can_interview"
  );

  const wantPracticeSkills = userSkills.filter(
    (skill) => skill.level === "want_practice"
  );

  const availableCanInterviewOptions = allSkills.filter(
    (skill) => !canInterviewSkills.some((s) => s.id === skill.id)
  );

  const availableWantPracticeOptions = allSkills.filter(
    (skill) => !wantPracticeSkills.some((s) => s.id === skill.id)
  );

  const inputStyle =
    "w-full p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition placeholder:text-slate-400";

  const handleSaveProfile = async () => {
    try {
      const payload = {};

      const displayName = `${formData.firstName} ${formData.lastName}`.trim();
      if (displayName && displayName !== (user?.displayName || user?.name || "")) {
        payload.displayName = displayName;
      }

      if (formData.role !== (user?.role || "requester")) {
        payload.role = formData.role;
      }

      if (formData.college !== (user?.college || "")) {
        payload.college = formData.college;
      }

      if (
        String(formData.year_of_study || "") !==
        String(user?.year_of_study || "")
      ) {
        payload.year_of_study = formData.year_of_study;
      }

      if (formData.linkedin_url !== (user?.linkedin_url || "")) {
        payload.linkedin_url = formData.linkedin_url;
      }

      if (Object.keys(payload).length === 0) {
        alert("No changes to save");
        return;
      }

      const updated = await api.request("/user/update-profile", {
        method: "PUT",
        body: payload,
      });

      if (updated.success) {
        setUser(updated.user);
        await fetchProfileData();
        alert("Profile updated!");
      }
    } catch (err) {
      alert("Update failed: " + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 py-10">
      <div className="max-w-4xl mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

          <button
            onClick={handleSaveProfile}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition shadow-md active:scale-95 text-sm"
          >
            <Save size={16} /> Save Changes
          </button>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-lg flex items-center gap-8">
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
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              {formData.firstName || formData.lastName
                ? `${formData.firstName} ${formData.lastName}`
                : "Your Name"}
            </h2>

            {/* <p className="text-sm text-slate-500 mt-1">
              {formData.bio || "e.g. Product Manager"}
            </p> */}
          </div>
        </div>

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
              { label: "College", name: "college" },
              { label: "Year of Study", name: "year_of_study" },
              { label: "LinkedIn URL", name: "linkedin_url" },
            ].map((field) => (
              <div key={field.name} className="space-y-2">
                <label className="text-xs text-black">
                  {field.label}
                  {field.name === "email" && <span className="text-slate-400 ml-1">(read only)</span>}
                </label>
                <input
                  type={field.name === "year_of_study" ? "number" : "text"}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  readOnly={field.name === "email"}
                  className={`${inputStyle} ${field.name === "email" ? "bg-slate-100 cursor-not-allowed" : ""}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Role Preference
          </h3>
          <p className="text-sm text-slate-600">
            Choose your preferred role for interviews
          </p>

          <div className="flex gap-6 flex-wrap">
            <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer hover:border-indigo-400 transition">
              <input
                type="radio"
                name="role"
                value="requester"
                checked={formData.role === "requester"}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600"
              />
              <span className="font-medium text-black">Candidate / Request Interview</span>
            </label>

            <label className="flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer hover:border-indigo-400 transition">
              <input
                type="radio"
                name="role"
                value="interviewer"
                checked={formData.role === "interviewer"}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600"
              />
              <span className="font-medium text-black">Interviewer / Accept Interviews</span>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-10">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Skills
          </h3>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-base font-semibold text-slate-800">Can Interview</h4>

              <div className="flex gap-3">
                <select
                  value={canInterviewSkill}
                  onChange={(e) => setCanInterviewSkill(e.target.value)}
                  className={inputStyle}
                >
                  <option value="">Select skill</option>
                  {availableCanInterviewOptions.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleAddSkill(canInterviewSkill, "can_interview")}
                  disabled={!canInterviewSkill}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {canInterviewSkills.map((skill) => (
                  <div
                    key={`can-${skill.id}`}
                    className="px-4 py-2 bg-green-50 text-green-700 rounded-full flex items-center gap-2 text-sm"
                  >
                    {skill.name}
                    <button onClick={() => handleRemoveSkill(skill.id, "can_interview")}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-base font-semibold text-slate-800">Want Practice</h4>

              <div className="flex gap-3">
                <select
                  value={wantPracticeSkill}
                  onChange={(e) => setWantPracticeSkill(e.target.value)}
                  className={inputStyle}
                >
                  <option value="">Select skill</option>
                  {availableWantPracticeOptions.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleAddSkill(wantPracticeSkill, "want_practice")}
                  disabled={!wantPracticeSkill}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {wantPracticeSkills.map((skill) => (
                  <div
                    key={`want-${skill.id}`}
                    className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full flex items-center gap-2 text-sm"
                  >
                    {skill.name}
                    <button onClick={() => handleRemoveSkill(skill.id, "want_practice")}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-10 shadow-lg space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 uppercase border-l-4 border-indigo-600 pl-4">
            Resume
          </h3>

          <label className="flex justify-center items-center border-2 border-dashed border-slate-300 p-6 rounded-xl cursor-pointer hover:border-indigo-500">
            <span className="text-sm text-slate-500">
              {resume ? "Resume uploaded successfully" : "Upload Resume (PDF, max 5MB)"}
            </span>

            <input
              type="file"
              accept="application/pdf"
              onChange={handleResumeUpload}
              className="hidden"
            />
          </label>

          {resume && (
            <a
              href={resume}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-indigo-600 underline"
            >
              View Uploaded Resume
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
