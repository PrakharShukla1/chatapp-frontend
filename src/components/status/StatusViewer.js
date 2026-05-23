// src/components/status/StatusViewer.js - View stories/status
import React, { useState, useEffect, useRef } from "react";
import { formatStatusTime } from "../../utils/dateUtils";
import api from "../../utils/api";

export default function StatusViewer({ statusData, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);
  const DURATION = 5000; // 5 seconds per status

  const statuses = statusData?.statuses || [];
  const current = statuses[currentIndex];

  useEffect(() => {
    if (!current) return;

    // Mark as viewed
    api.post(`/status/${current._id}/view`).catch(() => {});

    // Progress bar animation
    setProgress(0);
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(intervalRef.current);
        if (currentIndex < statuses.length - 1) {
          setCurrentIndex(i => i + 1);
        } else {
          onClose();
        }
      }
    }, 50);

    return () => clearInterval(intervalRef.current);
  }, [currentIndex, current?._id]);

  const goNext = () => {
    clearInterval(intervalRef.current);
    if (currentIndex < statuses.length - 1) setCurrentIndex(i => i + 1);
    else onClose();
  };

  const goPrev = () => {
    clearInterval(intervalRef.current);
    if (currentIndex > 0) setCurrentIndex(i => i - 1);
  };

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black" onClick={onClose}>
      <div
        className="relative w-full max-w-sm h-full max-h-screen bg-black overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Progress bars */}
        <div className="absolute top-3 left-3 right-3 z-20 flex gap-1">
          {statuses.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-none"
                style={{
                  width: i < currentIndex ? "100%" : i === currentIndex ? `${progress}%` : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-8 left-3 right-3 z-20 flex items-center gap-3">
          <img
            src={statusData.user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${statusData.user.name}`}
            alt=""
            className="w-10 h-10 rounded-full object-cover border-2 border-white"
          />
          <div>
            <p className="text-white font-semibold text-sm">{statusData.user.name}</p>
            <p className="text-white/60 text-xs">{formatStatusTime(current.createdAt)}</p>
          </div>
          <button onClick={onClose} className="ml-auto text-white/80 hover:text-white text-2xl">✕</button>
        </div>

        {/* Status content */}
        {current.type === "image" ? (
          <img
            src={current.content}
            alt="status"
            className="w-full h-full object-contain"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center p-8"
            style={{ backgroundColor: current.backgroundColor || "#075e54" }}
          >
            <p className="text-white text-2xl font-semibold text-center leading-relaxed">
              {current.content}
            </p>
          </div>
        )}

        {/* Tap areas for navigation */}
        <div className="absolute inset-0 flex z-10">
          <div className="w-1/2 h-full cursor-pointer" onClick={goPrev} />
          <div className="w-1/2 h-full cursor-pointer" onClick={goNext} />
        </div>

        {/* Viewers count */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center z-20">
          <div className="px-4 py-2 bg-black/40 rounded-full flex items-center gap-2">
            <span className="text-white/60 text-sm">👁</span>
            <span className="text-white text-sm">{current.viewers?.length || 0} views</span>
          </div>
        </div>
      </div>
    </div>
  );
}
