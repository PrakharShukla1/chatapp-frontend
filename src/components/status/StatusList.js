// src/components/status/StatusList.js
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../utils/api";
import { formatStatusTime } from "../../utils/dateUtils";

export default function StatusList({ statuses, onView, isDark }) {
  const { user } = useAuth();
  const [showCreate, setShowCreate] = useState(false);

  const text = isDark ? "text-white" : "text-gray-900";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";
  const hoverBg = isDark ? "hover:bg-dark-input/50" : "hover:bg-gray-50";

  return (
    <div>
      {/* My status / Create */}
      <div className={`px-4 py-3 border-b ${isDark ? "border-dark-border" : "border-gray-100"}`}>
        <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${subtext}`}>My Status</p>
        <button
          onClick={() => setShowCreate(true)}
          className={`flex items-center gap-3 w-full rounded-xl p-2 ${hoverBg} transition-colors`}
        >
          <div className="relative">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt=""
              className="w-12 h-12 rounded-full object-cover"
            />
            <span className="absolute bottom-0 right-0 w-5 h-5 bg-primary-500 rounded-full border-2 dark:border-dark-sidebar border-white flex items-center justify-center text-white text-xs font-bold">+</span>
          </div>
          <div className="text-left">
            <p className={`font-medium text-sm ${text}`}>Add Status</p>
            <p className={`text-xs ${subtext}`}>Share what's on your mind</p>
          </div>
        </button>
      </div>

      {/* Others' statuses */}
      {statuses.length > 0 && (
        <div className="px-4 py-3">
          <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${subtext}`}>Recent Updates</p>
          <div className="space-y-1">
            {statuses.map(group => (
              <button
                key={group.user._id}
                onClick={() => onView(group)}
                className={`flex items-center gap-3 w-full rounded-xl p-2 ${hoverBg} transition-colors`}
              >
                <div className="relative">
                  <img
                    src={group.user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${group.user.name}`}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-dark-sidebar"
                  />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <p className={`font-medium text-sm ${text}`}>{group.user.name}</p>
                  <p className={`text-xs ${subtext}`}>
                    {formatStatusTime(group.statuses[0].createdAt)} • {group.statuses.length} update{group.statuses.length > 1 ? "s" : ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {statuses.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-2">
          <span className="text-3xl">⭕</span>
          <p className={`text-sm ${subtext}`}>No status updates</p>
        </div>
      )}

      {/* Create Status Modal */}
      {showCreate && (
        <CreateStatusModal onClose={() => setShowCreate(false)} isDark={isDark} />
      )}
    </div>
  );
}

function CreateStatusModal({ onClose, isDark }) {
  const [type, setType] = useState("text");
  const [text, setText] = useState("");
  const [bgColor, setBgColor] = useState("#075e54");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const colors = ["#075e54", "#1a1a2e", "#7c3aed", "#dc2626", "#d97706", "#0891b2"];

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (type === "text" && !text.trim()) return;
    if (type === "image" && !file) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("type", type);
      if (type === "text") {
        formData.append("content", text);
        formData.append("backgroundColor", bgColor);
      } else {
        formData.append("image", file);
        formData.append("content", "image");
      }
      await api.post("/status", formData, { headers: { "Content-Type": "multipart/form-data" } });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const bg = isDark ? "bg-dark-sidebar" : "bg-white";
  const border = isDark ? "border-dark-border" : "border-gray-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className={`w-full max-w-sm mx-4 rounded-2xl shadow-2xl ${bg} border ${border}`} onClick={e => e.stopPropagation()}>
        <div className={`flex items-center justify-between px-5 py-4 border-b ${border}`}>
          <h3 className={`font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>Create Status</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-400 text-xl">✕</button>
        </div>

        <div className="p-5 space-y-4">
          {/* Type toggle */}
          <div className={`flex gap-2 p-1 rounded-xl ${isDark ? "bg-dark-input" : "bg-gray-100"}`}>
            {["text", "image"].map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${type === t ? "bg-primary-500 text-white" : isDark ? "text-gray-400" : "text-gray-600"}`}>
                {t === "text" ? "✍️ Text" : "🖼️ Image"}
              </button>
            ))}
          </div>

          {type === "text" ? (
            <>
              {/* Preview */}
              <div className="h-36 rounded-xl flex items-center justify-center p-4" style={{ backgroundColor: bgColor }}>
                <p className="text-white text-center text-sm font-medium leading-relaxed break-words">
                  {text || "Your status here..."}
                </p>
              </div>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="What's on your mind?"
                maxLength={200}
                rows={3}
                className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none ${isDark ? "bg-dark-input text-white" : "bg-gray-50 text-gray-900"}`}
              />
              {/* Color picker */}
              <div>
                <p className={`text-xs mb-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>Background Color</p>
                <div className="flex gap-2">
                  {colors.map(c => (
                    <button key={c} onClick={() => setBgColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${bgColor === c ? "scale-125 ring-2 ring-white" : ""}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {preview ? (
                <div className="relative h-48 rounded-xl overflow-hidden">
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  <button onClick={() => { setFile(null); setPreview(null); }}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full text-white flex items-center justify-center">✕</button>
                </div>
              ) : (
                <label className={`h-36 border-2 border-dashed ${isDark ? "border-dark-border text-gray-400" : "border-gray-300 text-gray-500"} rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary-400 transition-colors`}>
                  <span className="text-3xl">🖼️</span>
                  <span className="text-sm">Click to upload image</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                </label>
              )}
            </>
          )}

          <button onClick={handleSubmit} disabled={saving || (type === "text" && !text.trim()) || (type === "image" && !file)}
            className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
            {saving ? "Sharing..." : "Share Status"}
          </button>
        </div>
      </div>
    </div>
  );
}
