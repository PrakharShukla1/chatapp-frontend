// src/components/chat/MessageInput.js
import React, { useState, useRef, useEffect } from "react";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { useTheme } from "../../context/ThemeContext";

export default function MessageInput({ onSend, onTyping, editingMessage, onCancelEdit }) {
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const { isDark } = useTheme();
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const typingRef = useRef(false);

  // Populate input when editing
  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.message);
      inputRef.current?.focus();
    }
  }, [editingMessage]);

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!typingRef.current) {
      typingRef.current = true;
      onTyping(true);
    }
    clearTimeout(typingRef.stopTimer);
    typingRef.stopTimer = setTimeout(() => {
      typingRef.current = false;
      onTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === "Escape" && editingMessage) {
      onCancelEdit();
      setText("");
    }
  };

  const handleSend = () => {
    if (!text.trim() && !file) return;
    onSend({ text: text.trim(), file, replyTo });
    setText("");
    setFile(null);
    setFilePreview(null);
    setReplyTo(null);
    setShowEmoji(false);
    onTyping(false);
    typingRef.current = false;
  };

  const handleEmojiSelect = (emoji) => {
    setText(prev => prev + emoji.native);
    inputRef.current?.focus();
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    if (selected.type.startsWith("image/")) {
      const url = URL.createObjectURL(selected);
      setFilePreview(url);
    } else {
      setFilePreview(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
    fileRef.current.value = "";
  };

  const inputBg = isDark ? "bg-dark-input" : "bg-gray-100";
  const border = isDark ? "border-dark-border" : "border-gray-200";
  const text2 = isDark ? "text-white" : "text-gray-900";

  return (
    <div className={`dark:bg-dark-sidebar bg-white border-t ${border} px-4 py-3`}>
      {/* Edit indicator */}
      {editingMessage && (
        <div className="flex items-center justify-between mb-2 px-3 py-2 bg-primary-500/10 rounded-xl">
          <div>
            <p className="text-xs text-primary-400 font-medium">✏️ Editing message</p>
            <p className="text-xs dark:text-gray-400 text-gray-500 truncate">{editingMessage.message}</p>
          </div>
          <button onClick={() => { onCancelEdit(); setText(""); }} className="text-gray-400 hover:text-red-400 text-lg ml-2">✕</button>
        </div>
      )}

      {/* Reply indicator */}
      {replyTo && (
        <div className="flex items-center justify-between mb-2 px-3 py-2 bg-gray-100 dark:bg-dark-input rounded-xl">
          <div>
            <p className="text-xs text-primary-400 font-medium">↩️ Replying to</p>
            <p className="text-xs dark:text-gray-400 text-gray-500 truncate">{replyTo.message}</p>
          </div>
          <button onClick={() => setReplyTo(null)} className="text-gray-400 hover:text-red-400 text-lg ml-2">✕</button>
        </div>
      )}

      {/* File preview */}
      {file && (
        <div className="flex items-center gap-3 mb-2 p-2 bg-primary-500/10 rounded-xl">
          {filePreview ? (
            <img src={filePreview} alt="preview" className="w-16 h-16 rounded-lg object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-gray-200 dark:bg-dark-input flex items-center justify-center text-2xl">📎</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm dark:text-white text-gray-900 truncate">{file.name}</p>
            <p className="text-xs dark:text-gray-400 text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
          <button onClick={removeFile} className="text-red-400 hover:text-red-600 text-xl p-1">✕</button>
        </div>
      )}

      {/* Input row */}
      <div className={`flex items-end gap-2 ${inputBg} rounded-2xl px-3 py-2`}>
        {/* Emoji button */}
        <button
          onClick={() => setShowEmoji(prev => !prev)}
          className="p-1.5 dark:text-gray-400 text-gray-500 hover:text-primary-500 transition-colors flex-shrink-0 text-xl"
        >
          😊
        </button>

        {/* Text area */}
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={editingMessage ? "Edit message..." : "Type a message..."}
          rows={1}
          className={`flex-1 bg-transparent resize-none focus:outline-none text-sm ${text2} placeholder-gray-400 max-h-32 py-1`}
          style={{ minHeight: "24px" }}
          onInput={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px";
          }}
        />

        {/* File attach */}
        <button
          onClick={() => fileRef.current?.click()}
          className="p-1.5 dark:text-gray-400 text-gray-500 hover:text-primary-500 transition-colors flex-shrink-0 text-xl"
        >
          📎
        </button>
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt,.zip"
          onChange={handleFileChange}
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!text.trim() && !file}
          className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            (text.trim() || file)
              ? "bg-primary-500 hover:bg-primary-600 text-white shadow-lg scale-100"
              : "bg-gray-300 dark:bg-gray-600 text-gray-400 scale-90 cursor-not-allowed"
          }`}
        >
          <span className="text-sm">➤</span>
        </button>
      </div>

      {/* Emoji picker */}
      {showEmoji && (
        <div className="absolute bottom-20 left-4 z-50 shadow-2xl rounded-2xl overflow-hidden">
          <Picker
            data={data}
            onEmojiSelect={handleEmojiSelect}
            theme={isDark ? "dark" : "light"}
            previewPosition="none"
            skinTonePosition="none"
          />
        </div>
      )}
    </div>
  );
}
