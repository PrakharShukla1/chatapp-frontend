// src/components/chat/ChatWindow.js

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ChatHeader from "./ChatHeader";
import SearchBar from "./SearchBar";

import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";

import api from "../../utils/api";

export default function ChatWindow({
  conversation,
  messages,
  setMessages,
  loading,
  onBack,
  onStartCall,
}) {

  const { user } = useAuth();

  const {
    socket,
    joinConversation,
    leaveConversation,
  } = useSocket();

  const [typing, setTyping] = useState(null);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [searchResults, setSearchResults] =
    useState([]);

  const [editingMessage, setEditingMessage] =
    useState(null);

  const typingTimeoutRef = useRef(null);

  // ✅ auto scroll ref
  const messagesEndRef = useRef(null);

  // ─────────────────────────────────────────────
  // AUTO SCROLL TO BOTTOM
  // ─────────────────────────────────────────────
  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });

  }, [messages, typing]);

  // ─────────────────────────────────────────────
  // Join room
  // ─────────────────────────────────────────────
  useEffect(() => {

    if (!conversation?._id) return;

    joinConversation(conversation._id);

    return () => {
      leaveConversation(conversation._id);
    };

  }, [
    conversation?._id,
    joinConversation,
    leaveConversation,
  ]);

  // ─────────────────────────────────────────────
  // Typing listener
  // ─────────────────────────────────────────────
  useEffect(() => {

    if (!socket) return;

    socket.on(
      "typing",
      ({ userId, userName, isTyping }) => {

        if (userId !== user._id) {

          setTyping(
            isTyping
              ? { userName }
              : null
          );
        }
      }
    );

    return () => {
      socket.off("typing");
    };

  }, [socket, user._id]);

  // ─────────────────────────────────────────────
  // Typing emit
  // ─────────────────────────────────────────────
  const handleTyping = useCallback(
    (isTyping) => {

      if (!socket || !conversation) return;

      socket.emit("typing", {
        conversationId: conversation._id,
        isTyping,
      });

      clearTimeout(
        typingTimeoutRef.current
      );

      if (isTyping) {

        typingTimeoutRef.current =
          setTimeout(() => {

            socket.emit("typing", {
              conversationId:
                conversation._id,
              isTyping: false,
            });

          }, 2000);
      }

    },
    [socket, conversation]
  );

  // ─────────────────────────────────────────────
  // Send / Edit Message
  // ─────────────────────────────────────────────
  const sendMessage = useCallback(
    async ({ text, file, replyTo }) => {

      if (!text.trim() && !file) return;

      // EDIT MESSAGE
      if (editingMessage) {

        try {

          const res = await api.put(
            `/messages/${editingMessage._id}`,
            {
              message: text,
            }
          );

          setMessages((prev) =>
            prev.map((m) =>
              m._id === editingMessage._id
                ? res.data
                : m
            )
          );

        } catch (err) {

          console.log(
            "Edit message failed:",
            err
          );
        }

        setEditingMessage(null);

        return;
      }

      // SEND NEW MESSAGE
      try {

        const formData = new FormData();

        formData.append(
          "conversationId",
          conversation._id
        );

        formData.append(
          "message",
          text
        );

        if (replyTo) {
          formData.append(
            "replyTo",
            replyTo._id
          );
        }

        const other =
          conversation.participants?.find(
            (p) => p._id !== user._id
          );

        if (other) {
          formData.append(
            "receiverId",
            other._id
          );
        }

        if (conversation.isGroup) {
          formData.append(
            "groupId",
            conversation.groupId?._id
          );
        }

        if (file) {
          formData.append(
            "attachment",
            file
          );
        }

        const res = await api.post(
          "/messages",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          }
        );

        setMessages((prev) => {

          const exists = prev.find(
            (m) => m._id === res.data._id
          );

          if (exists) return prev;

          return [...prev, res.data];
        });

        handleTyping(false);

      } catch (err) {

        console.log(
          "Send message failed:",
          err
        );
      }

    },
    [
      conversation,
      user._id,
      editingMessage,
      setMessages,
      handleTyping,
    ]
  );

  // ─────────────────────────────────────────────
  // Delete Message
  // ─────────────────────────────────────────────
  const deleteMessage = useCallback(
    async (messageId, deleteFor) => {

      try {

        await api.delete(
          `/messages/${messageId}?deleteFor=${deleteFor}`
        );

        if (deleteFor === "everyone") {

          setMessages((prev) =>
            prev.map((m) =>
              m._id === messageId
                ? {
                    ...m,
                    isDeletedForEveryone: true,
                    message:
                      "This message was deleted",
                  }
                : m
            )
          );

        } else {

          setMessages((prev) =>
            prev.filter(
              (m) => m._id !== messageId
            )
          );
        }

      } catch (err) {

        console.log(
          "Delete message failed:",
          err
        );
      }

    },
    [setMessages]
  );

  // ─────────────────────────────────────────────
  // Search
  // ─────────────────────────────────────────────
  const handleSearch = useCallback(
    async (query) => {

      setSearchQuery(query);

      if (!query.trim()) {

        setSearchResults([]);

        return;
      }

      try {

        const res = await api.get(
          `/messages/search/${conversation._id}?q=${query}`
        );

        setSearchResults(res.data);

      } catch (err) {

        console.log(
          "Search failed:",
          err
        );
      }

    },
    [conversation?._id]
  );

  // ─────────────────────────────────────────────
  // Other user
  // ─────────────────────────────────────────────
  const otherUser =
    conversation?.isGroup
      ? null
      : conversation?.participants?.find(
          (p) => p._id !== user._id
        );

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden dark:bg-dark-chat bg-light-chat">

      {/* Header */}
      <div className="sticky top-0 z-30 bg-white dark:bg-dark-chat">

        <ChatHeader
          conversation={conversation}
          otherUser={otherUser}
          onBack={onBack}
          onSearch={() =>
            setSearchOpen((prev) => !prev)
          }
          onStartCall={onStartCall}
        />

      </div>

      {/* Search */}
      {searchOpen && (
        <SearchBar
          query={searchQuery}
          results={searchResults}
          onSearch={handleSearch}
          onClose={() => {

            setSearchOpen(false);

            setSearchQuery("");

            setSearchResults([]);

          }}
        />
      )}

      {/* Messages */}
    <div className="flex-1 overflow-y-auto px-2 min-h-0">

        <MessageList
          messages={messages}
          currentUserId={user._id}
          loading={loading}
          typing={typing}
          searchQuery={searchQuery}
          onDelete={deleteMessage}
          onEdit={setEditingMessage}
        />

        {/* AUTO SCROLL TARGET */}
        <div ref={messagesEndRef} />

      </div>

      {/* Input */}
      <div className="sticky bottom-0 z-30 bg-white dark:bg-dark-chat">

        <MessageInput
          onSend={sendMessage}
          onTyping={handleTyping}
          editingMessage={editingMessage}
          onCancelEdit={() =>
            setEditingMessage(null)
          }
        />

      </div>

    </div>
  );
}