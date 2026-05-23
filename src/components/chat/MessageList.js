// src/components/chat/MessageList.js
import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import { formatMessageGroupDate } from "../../utils/dateUtils";

export default function MessageList({
  messages,
  currentUserId,
  loading,
  typing,
  searchQuery,
  onDelete,
  onEdit,
}) {

  const bottomRef = useRef(null);
  const prevLengthRef = useRef(0);

  // ───────────────────────────────────────────────────────────
  // Auto scroll on new message
  // ───────────────────────────────────────────────────────────
  useEffect(() => {

    if (messages.length > prevLengthRef.current) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }

    prevLengthRef.current = messages.length;

  }, [messages]);

  // ───────────────────────────────────────────────────────────
  // Loading state
  // ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">

        <div className="w-6 h-6 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />

      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Group messages by date
  // ───────────────────────────────────────────────────────────
  const groupedMessages = [];

  let lastDate = null;

  messages.forEach((msg) => {

    const dateStr = formatMessageGroupDate(msg.createdAt);

    if (dateStr !== lastDate) {

      groupedMessages.push({
        type: "date",
        label: dateStr,
      });

      lastDate = dateStr;
    }

    groupedMessages.push({
      type: "message",
      data: msg,
    });
  });

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 chat-bg-dark dark:chat-bg-dark chat-bg-light">

      {/* Empty chat */}
      {groupedMessages.length === 0 && (
        <div className="flex items-center justify-center h-full">

          <p className="dark:text-gray-500 text-gray-400 text-sm">
            No messages yet. Say hello! 👋
          </p>

        </div>
      )}

      {/* Messages */}
      {groupedMessages.map((item, idx) => {

        // ─── Date separator ────────────────────────────────
        if (item.type === "date") {

          return (
            <div
              key={`date-${idx}`}
              className="flex items-center justify-center my-4"
            >

              <span className="px-3 py-1 dark:bg-dark-sidebar bg-white/70 dark:text-gray-400 text-gray-500 text-xs rounded-full shadow">

                {item.label}

              </span>

            </div>
          );
        }

        const message = item.data;

        // ───────────────────────────────────────────────────
        // FIXED SELF MESSAGE DETECTION
        // Handles BOTH:
        // senderId: "123"
        // senderId: { _id: "123" }
        // ───────────────────────────────────────────────────
        const senderId =
          typeof message.senderId === "object"
            ? message.senderId?._id
            : message.senderId;

        const isSelf =
          senderId?.toString() === currentUserId?.toString();

        return (
          <MessageBubble
            key={message._id}
            message={message}
            isSelf={isSelf}
            searchQuery={searchQuery}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        );

      })}

      {/* Typing Indicator */}
      {typing && (
        <div className="flex items-end gap-2 animate-fade-in">

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gray-500/30 flex items-center justify-center text-xs text-white">

            {typing.userName?.[0]?.toUpperCase() || "U"}

          </div>

          {/* Bubble */}
          <div className="dark:bg-dark-bubble bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm">

            <div className="flex gap-1 items-center h-4">

              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="typing-dot w-2 h-2 rounded-full bg-gray-400 animate-bounce-dot"
                  style={{
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}

            </div>

          </div>

        </div>
      )}

      {/* Bottom scroll target */}
      <div ref={bottomRef} />

    </div>
  );
}