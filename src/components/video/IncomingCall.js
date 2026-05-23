// src/components/video/IncomingCall.js
import React, { useEffect, useState } from "react";

export default function IncomingCall({ caller, onAccept, onReject }) {
  const [ringing, setRinging] = useState(true);

  // Auto-reject after 30 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onReject();
    }, 30000);
    return () => clearTimeout(timer);
  }, [onReject]);

  return (
    <div className="fixed top-6 right-6 z-50 w-80 bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden animate-slide-in">
      {/* Animated top bar */}
      <div className="h-1 bg-gradient-to-r from-green-400 via-primary-500 to-green-400 animate-pulse" />

      <div className="p-5">
        {/* Caller info */}
        <div className="flex items-center gap-4 mb-5">
          <div className="relative">
            {caller?.avatar ? (
              <img src={caller.avatar} alt={caller.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-green-400" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xl font-bold ring-2 ring-green-400">
                {caller?.name?.[0]?.toUpperCase()}
              </div>
            )}
            {/* Ringing animation */}
            <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center text-xs animate-bounce">
              📹
            </span>
          </div>
          <div>
            <p className="text-white font-semibold text-base">{caller?.name || "Unknown"}</p>
            <p className="text-green-400 text-sm animate-pulse">Incoming video call...</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          {/* Reject */}
          <button
            onClick={onReject}
            className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <span className="text-xl">📵</span>
            <span className="text-sm">Decline</span>
          </button>

          {/* Accept */}
          <button
            onClick={onAccept}
            className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 animate-pulse"
          >
            <span className="text-xl">📞</span>
            <span className="text-sm">Accept</span>
          </button>
        </div>
      </div>
    </div>
  );
}
