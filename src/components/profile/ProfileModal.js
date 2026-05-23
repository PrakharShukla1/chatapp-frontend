// src/components/profile/ProfileModal.js
import React, { useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import api from "../../utils/api";

export default function ProfileModal({ onClose }) {
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("profile"); // profile | password
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const fileRef = useRef(null);

  const bg = isDark ? "bg-dark-sidebar" : "bg-white";
  const border = isDark ? "border-dark-border" : "border-gray-200";
  const text = isDark ? "text-white" : "text-gray-900";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";
  const inputClass = `w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm ${isDark ? "bg-dark-input border-dark-border text-white" : "bg-gray-50 border-gray-200 text-gray-900"}`;

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("bio", bio);
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await api.put("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
         timeout: 120000,
      });
      updateUser(res.data);
      setMessage("✅ Profile updated!");
      setAvatarFile(null);
    }  catch (err) {
  console.log("PROFILE UPDATE ERROR:", err);

  setMessage(
    "❌ " + (err.response?.data?.message || "Failed to update")
  );


} finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      setMessage("❌ New passwords don't match");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      await api.put("/users/password", {
        currentPassword: passwords.current,
        newPassword: passwords.new,
      });
      setMessage("✅ Password changed!");
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.message || "Failed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className={`w-full max-w-md mx-4 rounded-2xl shadow-2xl ${bg} border ${border} overflow-hidden`} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${border}`}>
          <h3 className={`font-semibold ${text}`}>My Profile</h3>
          <button onClick={onClose} className={`${subtext} hover:text-red-400 text-xl`}>✕</button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${border}`}>
          {["profile", "password"].map(t => (
            <button key={t} onClick={() => { setTab(t); setMessage(""); }}
              className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors ${tab === t ? "text-primary-500 border-b-2 border-primary-500" : subtext}`}>
              {t === "profile" ? "👤 Profile" : "🔒 Password"}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === "profile" ? (
            <div className="space-y-4">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="avatar" className="w-24 h-24 rounded-full object-cover ring-4 ring-primary-500/30" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-white text-xl">📷</span>
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                <p className={`text-xs ${subtext}`}>Click to change avatar</p>
              </div>

              {/* Name */}
              <div>
                <label className={`block text-xs font-medium mb-1 ${subtext}`}>Display Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} />
              </div>

              {/* Bio */}
              <div>
                <label className={`block text-xs font-medium mb-1 ${subtext}`}>Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className={`${inputClass} resize-none`}
                  rows={3}
                  maxLength={150}
                  placeholder="Tell something about yourself..."
                />
                <p className={`text-xs ${subtext} text-right mt-1`}>{bio.length}/150</p>
              </div>

              {/* Email (read-only) */}
              <div>
                <label className={`block text-xs font-medium mb-1 ${subtext}`}>Email</label>
                <input type="email" value={user.email} disabled className={`${inputClass} opacity-50 cursor-not-allowed`} />
              </div>

              {message && <p className={`text-sm ${message.startsWith("✅") ? "text-green-400" : "text-red-400"}`}>{message}</p>}

              <button onClick={handleSaveProfile} disabled={saving}
                className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {["current", "new", "confirm"].map(field => (
                <div key={field}>
                  <label className={`block text-xs font-medium mb-1 ${subtext} capitalize`}>
                    {field === "current" ? "Current Password" : field === "new" ? "New Password" : "Confirm New Password"}
                  </label>
                  <input
                    type="password"
                    value={passwords[field]}
                    onChange={e => setPasswords(prev => ({ ...prev, [field]: e.target.value }))}
                    className={inputClass}
                    placeholder="••••••••"
                  />
                </div>
              ))}

              {message && <p className={`text-sm ${message.startsWith("✅") ? "text-green-400" : "text-red-400"}`}>{message}</p>}

              <button onClick={handleChangePassword} disabled={saving}
                className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
                {saving ? "Updating..." : "Change Password"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
