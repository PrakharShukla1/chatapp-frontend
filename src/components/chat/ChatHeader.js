// src/components/chat/ChatHeader.js
import React from "react";
import { useSocket } from "../../context/SocketContext";
import { formatLastSeen } from "../../utils/dateUtils";

export default function ChatHeader({ conversation, otherUser, onBack, onSearch, onStartCall }) {
  const { onlineUsers } = useSocket();
  const isOnline = otherUser && onlineUsers.has(otherUser._id);

  const name = conversation?.isGroup
    ? conversation.groupId?.name
    : otherUser?.name || "Chat";

  const avatar = conversation?.isGroup
    ? conversation.groupId?.avatar
    : otherUser?.avatar;

  const subtitle = conversation?.isGroup
    ? `${conversation.groupId?.members?.length || 0} members`
    : isOnline
      ? "Online"
      : formatLastSeen(otherUser?.lastSeen);

  return (
    <div className="flex items-center gap-3 px-4 py-3 dark:bg-dark-sidebar bg-white border-b dark:border-dark-border border-gray-200 shadow-sm">
      {/* Back button (mobile) */}
      <button onClick={onBack} className="md:hidden p-1 dark:text-gray-400 text-gray-600 hover:text-primary-500">
        ←
      </button>

      {/* Avatar */}
      <div className="relative">
        {avatar ? (
          <img src={avatar} alt={name} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold">
            {name?.[0]?.toUpperCase()}
          </div>
        )}
        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 dark:border-dark-sidebar border-white" />
        )}
      </div>

      {/* Name & Status */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold dark:text-white text-gray-900 text-sm">{name}</h3>
        <p className={`text-xs ${isOnline ? "text-green-400" : "dark:text-gray-400 text-gray-500"}`}>
          {subtitle}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button onClick={onSearch} className="p-2 dark:text-gray-400 text-gray-600 hover:text-primary-500 transition-colors" title="Search">
          🔍
        </button>
        {!conversation?.isGroup && (
          <button
            onClick={() => onStartCall(otherUser)}
            className="p-2 dark:text-gray-400 text-gray-600 hover:text-green-400 transition-colors"
            title="Video Call"
          >
            📹
          </button>
        )}
       
      </div>
    </div>
  );
}
