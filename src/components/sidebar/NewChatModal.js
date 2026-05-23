// src/components/sidebar/NewChatModal.js - Start new chat or create group
import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";

export default function NewChatModal({ onClose, onConversationCreated, isDark }) {
  const { user } = useAuth();
  const [tab, setTab] = useState("direct"); // direct | group
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState("");

  const bg = isDark ? "bg-dark-sidebar" : "bg-white";
  const border = isDark ? "border-dark-border" : "border-gray-200";
  const text = isDark ? "text-white" : "text-gray-900";
  const inputBg = isDark ? "bg-dark-input" : "bg-gray-100";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users?search=${search}`);
        setUsers(res.data);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const startDirectChat = async (targetUser) => {
    try {
      const res = await api.post("/conversations", { userId: targetUser._id });
      onConversationCreated(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;
    try {
      const formData = new FormData();
      formData.append("name", groupName);
      formData.append("memberIds", JSON.stringify(selectedUsers.map(u => u._id)));
      const res = await api.post("/groups", formData);
      // Load the conversation
      const convRes = await api.get("/conversations");
      const newConv = convRes.data.find(c => c._id === res.data.conversationId);
      onConversationCreated(newConv || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleUser = (u) => {
    setSelectedUsers(prev =>
      prev.find(p => p._id === u._id) ? prev.filter(p => p._id !== u._id) : [...prev, u]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className={`w-full max-w-md mx-4 rounded-2xl shadow-2xl ${bg} border ${border} overflow-hidden`} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${border}`}>
          <h3 className={`font-semibold ${text}`}>New Conversation</h3>
          <button onClick={onClose} className={`${subtext} hover:text-red-400 text-xl`}>✕</button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${border}`}>
          {["direct", "group"].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors ${tab === t ? "text-primary-500 border-b-2 border-primary-500" : subtext}`}>
              {t === "direct" ? "👤 Direct" : "👥 Group"}
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* Group name input */}
          {tab === "group" && (
            <input
              type="text"
              placeholder="Group name..."
              value={groupName}
              onChange={e => setGroupName(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${inputBg} ${text}`}
            />
          )}

          {/* Selected users for group */}
          {tab === "group" && selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedUsers.map(u => (
                <span key={u._id} className="flex items-center gap-1 px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-xs">
                  {u.name}
                  <button onClick={() => toggleUser(u)} className="ml-1 hover:text-red-400">✕</button>
                </span>
              ))}
            </div>
          )}

          {/* Search */}
          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-3 ${inputBg}`}>
            <span className={subtext}>🔍</span>
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={`flex-1 bg-transparent text-sm focus:outline-none ${text} placeholder-gray-400`}
            />
          </div>

          {/* User list */}
          <div className="max-h-64 overflow-y-auto space-y-1">
            {loading ? (
              <p className={`text-center py-4 text-sm ${subtext}`}>Searching...</p>
            ) : users.length === 0 ? (
              <p className={`text-center py-4 text-sm ${subtext}`}>No users found</p>
            ) : users.map(u => (
              <button
                key={u._id}
                onClick={() => tab === "direct" ? startDirectChat(u) : toggleUser(u)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                  selectedUsers.find(s => s._id === u._id)
                    ? "bg-primary-500/20"
                    : isDark ? "hover:bg-dark-input" : "hover:bg-gray-50"
                }`}
              >
                <img
                  src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`}
                  alt={u.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${text}`}>{u.name}</p>
                  <p className={`text-xs ${subtext} truncate`}>{u.bio}</p>
                </div>
                {u.isOnline && <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />}
              </button>
            ))}
          </div>

          {/* Create group button */}
          {tab === "group" && (
            <button
              onClick={createGroup}
              disabled={!groupName.trim() || selectedUsers.length === 0}
              className="w-full mt-3 py-2.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Create Group ({selectedUsers.length} members)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
