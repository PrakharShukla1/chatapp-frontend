// src/components/chat/MessageBubble.js
import React, { useState } from "react";
import { formatMessageTime } from "../../utils/dateUtils";

function highlightText(text, query) {
  if (!query) return text;

  const parts = text.split(new RegExp(`(${query})`, "gi"));

  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={i}
        className="bg-yellow-400 text-black rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function MessageBubble({
  message,
  isSelf,
  searchQuery,
  onDelete,
  onEdit,
}) {
  const [showMenu, setShowMenu] = useState(false);

  const isDeleted = message.isDeletedForEveryone;
  const isImage = message.type === "image";
  const isFile = message.type === "file";

  const bubbleBase =
    "relative max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl shadow-sm animate-fade-in";

  const selfBubble = `${bubbleBase} bg-primary-500 text-white rounded-br-sm ml-auto`;

  const otherBubble = `${bubbleBase} dark:bg-dark-bubble bg-white dark:text-white text-gray-900 rounded-bl-sm`;

  const getStatusIcon = () => {

  if (!isSelf) return null;

  switch (message.status) {

    case "seen":
      return (
        <span className="text-blue-300 font-bold">
          ✓✓
        </span>
      );

    case "delivered":
      return (
        <span className="text-white/80 font-bold">
          ✓✓
        </span>
      );

    case "sent":
    default:
      return (
        <span className="text-white/60 font-bold">
          ✓
        </span>
      );
  }
};

  return (
    <div
      className={`flex items-end gap-2 group ${
        isSelf ? "flex-row-reverse" : "flex-row"
      } mb-1`}
    >

      {/* Avatar */}
      {!isSelf && (
        <img
          src={
            message.senderId?.avatar ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${message.senderId?.name}`
          }
          alt=""
          className="w-7 h-7 rounded-full object-cover flex-shrink-0 mb-1"
        />
      )}

      <div
        className={`relative ${
          isSelf ? "items-end" : "items-start"
        } flex flex-col`}
      >

        {/* Sender name */}
        {!isSelf && message.senderId?.name && (
          <span className="text-xs text-primary-400 font-medium mb-1 ml-1">
            {message.senderId.name}
          </span>
        )}

        {/* Reply preview */}
        {message.replyTo && !isDeleted && (
          <div
            className={`mb-1 px-3 py-1.5 rounded-lg border-l-4 border-primary-400 text-xs max-w-xs truncate ${
              isSelf
                ? "dark:bg-primary-600 bg-primary-600 text-white/80"
                : "dark:bg-dark-input bg-gray-100 dark:text-gray-400 text-gray-500"
            }`}
          >
            {message.replyTo.message || "📎 Attachment"}
          </div>
        )}

        {/* Message bubble */}
        <div
          className={isSelf ? selfBubble : otherBubble}
          onDoubleClick={() =>
            !isDeleted && setShowMenu((prev) => !prev)
          }
        >

          {/* Deleted message */}
          {isDeleted ? (
            <span className="italic opacity-60 text-sm">
              🚫 This message was deleted
            </span>

          ) : isImage ? (

            /* Image */
            <div>
              <img
                src={message.attachment?.url}
                alt="attachment"
                className="rounded-xl max-w-full max-h-48 object-cover cursor-pointer"
                onClick={() =>
                  window.open(message.attachment?.url, "_blank")
                }
              />

              {message.message && (
                <p className="mt-1 text-sm">
                  {message.message}
                </p>
              )}
            </div>

          ) : isFile ? (

            /* File */
            <a
              href={message.attachment?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:underline"
            >
              <span className="text-2xl">📎</span>

              <div>
                <p className="text-sm font-medium">
                  {message.attachment?.fileName || "File"}
                </p>

                <p className="text-xs opacity-70">
                  Click to download
                </p>
              </div>
            </a>

          ) : (

            /* Text message */
            <p className="text-sm leading-relaxed break-words">
              {highlightText(message.message, searchQuery)}
            </p>
          )}

          {/* Timestamp + status */}
          <div
            className={`flex items-center gap-1 mt-1 ${
              isSelf ? "justify-end" : "justify-start"
            }`}
          >

            {/* Time */}
            <span
              className={`text-xs ${
                isSelf
                  ? "text-white/60"
                  : "dark:text-gray-400 text-gray-400"
              }`}
            >
              {formatMessageTime(message.createdAt)}
            </span>

            {/* Edited */}
            {message.isEdited && !isDeleted && (
              <span
                className={`text-xs ${
                  isSelf
                    ? "text-white/50"
                    : "dark:text-gray-500 text-gray-400"
                }`}
              >
                • edited
              </span>
            )}

            {/* Status */}
            {isSelf && (
              <span className="text-xs ml-1">
                {getStatusIcon()}
              </span>
            )}
          </div>
        </div>

        {/* Context menu */}
        {showMenu && !isDeleted && (
          <div
className={`absolute z-[999] mb-2 ${
  isSelf ? "right-0" : "left-0"
} bottom-full  bg-white dark:bg-dark-sidebar rounded-xl shadow-xl border dark:border-dark-border border-gray-200 overflow-hidden min-w-36`}
            onMouseLeave={() => setShowMenu(false)}
          >

            {isSelf && (
              <>
                <button
                  onClick={() => {
                    onEdit(message);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm dark:text-gray-200 text-gray-700 hover:bg-primary-500/10 flex items-center gap-2"
                >
                  ✏️ Edit
                </button>

                <button
                  onClick={() => {
                    onDelete(message._id, "everyone");
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                >
                  🗑️ Delete for Everyone
                </button>
              </>
            )}

            <button
              onClick={() => {
                onDelete(message._id, "me");
                setShowMenu(false);
              }}
              className="w-full px-4 py-2.5 text-left text-sm dark:text-gray-400 text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-input flex items-center gap-2"
            >
              🙈 Delete for Me
            </button>
          </div>
        )}
      </div>

      {/* Close menu overlay */}
      {showMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}