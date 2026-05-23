// src/components/sidebar/ConversationList.js
import React from "react";
import { formatConversationDate } from "../../utils/dateUtils";

export default function ConversationList({ conversations, activeConversation, onSelect, currentUserId, isDark }) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 gap-2">
        <span className="text-3xl">💭</span>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>No conversations yet</p>
      </div>
    );
  }

  return (
    <div>
      {conversations.map(conv => (
        <ConversationItem
          key={conv._id}
          conversation={conv}
          isActive={activeConversation?._id === conv._id}
          onSelect={() => onSelect(conv)}
          currentUserId={currentUserId}
          isDark={isDark}
        />
      ))}
    </div>
  );
}

function ConversationItem({ conversation, isActive, onSelect, currentUserId, isDark }) {
  // Get the other participant for direct chats
  const other = conversation.isGroup
    ? null
    : conversation.participants?.find(p => p._id !== currentUserId);

  const name = conversation.isGroup ? conversation.groupId?.name : other?.name;
  const avatar = conversation.isGroup
    ? (conversation.groupId?.avatar || null)
    : (other?.avatar || null);
  const isOnline = !conversation.isGroup && other?.isOnline;

  const lastMsg = conversation.lastMessage;
  const preview = lastMsg?.isDeletedForEveryone
    ? "🚫 This message was deleted"
    : lastMsg?.type === "image" ? "📷 Photo"
    : lastMsg?.type === "file" ? "📎 File"
    : lastMsg?.message || "Start chatting...";

  const activeBg = isDark ? "bg-dark-input" : "bg-primary-50";
  const hoverBg = isDark ? "hover:bg-dark-input/50" : "hover:bg-gray-50";

  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${isActive ? activeBg : hoverBg} border-b ${isDark ? "border-dark-border/30" : "border-gray-100"}`}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {avatar ? (
          <img src={avatar} alt={name} className="w-12 h-12 rounded-full object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold text-lg">
            {name?.[0]?.toUpperCase()}
          </div>
        )}
        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white pulse-online" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className={`font-semibold text-sm truncate ${isDark ? "text-white" : "text-gray-900"}`}>
            {name || "Unknown"}
          </span>
          {lastMsg && (
            <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"} flex-shrink-0 ml-1`}>
              {formatConversationDate(lastMsg.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className={`text-xs truncate ${isDark ? "text-gray-400" : "text-gray-500"}`}>{preview}</p>
          {/* Message status for sent messages */}
          {lastMsg?.senderId?._id === currentUserId && (
            <span className="text-xs ml-1 flex-shrink-0">
              {lastMsg.status === "seen" ? "✓✓" : lastMsg.status === "delivered" ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
