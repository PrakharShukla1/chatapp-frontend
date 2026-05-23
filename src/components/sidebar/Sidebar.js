// src/components/sidebar/Sidebar.js - Main Sidebar
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useSocket } from "../../context/SocketContext";
import ConversationList from "./ConversationList";
import NewChatModal from "./NewChatModal";
import StatusList from "../status/StatusList";
import api from "../../utils/api";

export default function Sidebar({ conversations, activeConversation, onSelectConversation, onNewConversation, onShowProfile, onShowStatus }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { isConnected } = useSocket();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("chats"); // chats | status
  const [showNewChat, setShowNewChat] = useState(false);
  const [statuses, setStatuses] = useState([]);

  // Load statuses when tab is status
  useEffect(() => {
    if (tab === "status") {
      api.get("/status").then(res => setStatuses(res.data)).catch(() => {});
    }
  }, [tab]);

  const filteredConversations = conversations.filter(c => {
    if (!search) return true;
    const other = c.isGroup ? c.groupId?.name : c.participants?.find(p => p._id !== user._id)?.name;
    return other?.toLowerCase().includes(search.toLowerCase());
  });

  const bg = isDark ? "bg-dark-sidebar" : "bg-light-sidebar";
  const border = isDark ? "border-dark-border" : "border-light-border";
  const text = isDark ? "text-white" : "text-gray-900";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";
  const inputBg = isDark ? "bg-dark-input" : "bg-gray-100";

  return (
    <div className={`flex flex-col w-full h-full ${bg} border-r ${border}`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-4 py-3 border-b ${border}`}>
        <div className="flex items-center gap-3">
          <button onClick={onShowProfile} className="relative">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 ${isDark ? "border-dark-sidebar" : "border-white"} ${isConnected ? "bg-green-400" : "bg-gray-400"}`} />
          </button>
          <div>
            <p className={`font-semibold text-sm ${text}`}>{user.name}</p>
            <p className={`text-xs ${subtext}`}>{isConnected ? "Online" : "Connecting..."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className={`p-2 rounded-lg ${inputBg} ${subtext} hover:text-primary-500 transition-colors`}>
            {isDark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => setShowNewChat(true)} className="p-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors text-sm">
            ✏️
          </button>
          <button onClick={logout} className={`p-2 rounded-lg ${inputBg} ${subtext} hover:text-red-400 transition-colors text-sm`} title="Logout">
            🚪
          </button>
        </div>
      </div>

      {/* Search */}
      <div className={`px-4 py-3 border-b ${border}`}>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${inputBg}`}>
          <span className={subtext}>🔍</span>
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`flex-1 bg-transparent text-sm focus:outline-none ${text} placeholder-gray-400`}
          />
          {search && <button onClick={() => setSearch("")} className={`${subtext} text-xs`}>✕</button>}
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex border-b ${border}`}>
        {["chats", "status"].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? "text-primary-500 border-b-2 border-primary-500"
                : `${subtext} hover:text-primary-400`
            }`}
          >
            {t === "chats" ? "💬 Chats" : "⭕ Status"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === "chats" ? (
          <ConversationList
            conversations={filteredConversations}
            activeConversation={activeConversation}
            onSelect={onSelectConversation}
            currentUserId={user._id}
            isDark={isDark}
          />
        ) : (
          <StatusList statuses={statuses} onView={onShowStatus} isDark={isDark} />
        )}
      </div>

      {/* New Chat Modal */}
      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onConversationCreated={(conv) => {
            onNewConversation();
            onSelectConversation(conv);
            setShowNewChat(false);
          }}
          isDark={isDark}
        />
      )}
    </div>
  );
}
