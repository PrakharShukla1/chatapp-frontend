// src/components/chat/SearchBar.js
import React, { useRef, useEffect } from "react";

export default function SearchBar({ query, results, onSearch, onClose }) {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="px-4 py-2 dark:bg-dark-sidebar bg-white border-b dark:border-dark-border border-gray-200">
      <div className="flex items-center gap-2 dark:bg-dark-input bg-gray-100 rounded-xl px-3 py-2">
        <span className="text-gray-400">🔍</span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search in conversation..."
          className="flex-1 bg-transparent text-sm dark:text-white text-gray-900 placeholder-gray-400 focus:outline-none"
        />
        {results.length > 0 && (
          <span className="text-xs text-primary-400 font-medium">{results.length} found</span>
        )}
        <button onClick={onClose} className="text-gray-400 hover:text-red-400 ml-1">✕</button>
      </div>
    </div>
  );
}
