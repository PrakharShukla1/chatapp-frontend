// src/components/video/VideoCall.js - WebRTC Video Calling
import React, { useEffect, useRef, useState } from "react";

export default function VideoCall({ callState, onEnd, socket, currentUser }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatus, setCallStatus] = useState(
    callState.type === "outgoing" ? "Calling..." : "Connecting..."
  );

  // ICE servers (STUN)
  const iceServers = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  useEffect(() => {
    startCall();
    return () => cleanup();
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Caller: remote accepted
    socket.on("call_accepted", async ({ answer }) => {
      setCallStatus("Connected");
      try {
        await peerConnectionRef.current?.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
      } catch (e) { console.error("setRemoteDescription error:", e); }
    });

    // Both: receive ICE candidate
    socket.on("ice_candidate", async ({ candidate }) => {
      try {
        await peerConnectionRef.current?.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      } catch (e) { console.error("addIceCandidate error:", e); }
    });

    return () => {
      socket.off("call_accepted");
      socket.off("ice_candidate");
    };
  }, [socket]);

  const startCall = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Create peer connection
      const pc = new RTCPeerConnection(iceServers);
      peerConnectionRef.current = pc;

      // Add local tracks to peer connection
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      // On remote stream
      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
          setCallStatus("Connected");
        }
      };

      // ICE candidate handler
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          const targetId = callState.type === "outgoing"
            ? callState.targetUser?._id
            : callState.callerId;

          socket?.emit("ice_candidate", {
            targetUserId: targetId,
            candidate: event.candidate,
          });
        }
      };

      // If outgoing call: create and send offer
      if (callState.type === "outgoing") {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket?.emit("call_user", {
          targetUserId: callState.targetUser?._id,
          offer,
          callerInfo: {
            _id: currentUser._id,
            name: currentUser.name,
            avatar: currentUser.avatar,
          },
        });
      }

      // If incoming call (active): set remote offer, create answer
      if (callState.type === "active" && callState.offer) {
        await pc.setRemoteDescription(new RTCSessionDescription(callState.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket?.emit("call_accepted", {
          callerId: callState.callerId,
          answer,
        });
        setCallStatus("Connected");
      }
    } catch (err) {
      console.error("Error starting call:", err);
      setCallStatus("Failed to access camera/mic");
    }
  };

  const cleanup = () => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    peerConnectionRef.current?.close();
  };

  const handleEnd = () => {
    const targetId = callState.type === "outgoing"
      ? callState.targetUser?._id
      : callState.callerId;
    socket?.emit("call_ended", { targetUserId: targetId });
    cleanup();
    onEnd();
  };

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = isMuted;
      setIsMuted(prev => !prev);
    }
  };

  const toggleVideo = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = isVideoOff;
      setIsVideoOff(prev => !prev);
    }
  };

  const callerName = callState.type === "outgoing"
    ? callState.targetUser?.name
    : callState.callerInfo?.name;

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col">
      {/* Remote video (full screen) */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Status overlay */}
      {callStatus !== "Connected" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/90">
          <div className="w-24 h-24 rounded-full bg-primary-500/20 flex items-center justify-center mb-4 ring-4 ring-primary-500/30 animate-pulse">
            <span className="text-5xl">📹</span>
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">{callerName}</h2>
          <p className="text-gray-400 text-sm">{callStatus}</p>
        </div>
      )}

      {/* Local video (picture-in-picture) */}
      <div className="absolute top-4 right-4 w-32 h-44 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          style={{ transform: "scaleX(1)" }}
          className={`w-full h-full object-cover scale-x-100 ${isVideoOff ? "opacity-0" : ""}`}
        />
        {isVideoOff && (
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
            <span className="text-3xl">🚫</span>
          </div>
        )}
      </div>

      {/* Caller name bar */}
      <div className="absolute top-4 left-4">
        <p className="text-white font-semibold text-lg drop-shadow">{callerName}</p>
        <p className="text-green-400 text-sm">{callStatus}</p>
      </div>

      {/* Controls */}
      <div className="absolute bottom-10 left-0 right-0 flex items-center justify-center gap-6">
        {/* Mute */}
        <button
          onClick={toggleMute}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all shadow-lg ${
            isMuted ? "bg-red-500 text-white" : "bg-white/20 text-white hover:bg-white/30"
          }`}
        >
          {isMuted ? "🔇" : "🎙️"}
        </button>

        {/* End call */}
        <button
          onClick={handleEnd}
          className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-3xl text-white shadow-xl transition-all scale-110"
        >
          📵
        </button>

        {/* Toggle camera */}
        <button
          onClick={toggleVideo}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all shadow-lg ${
            isVideoOff ? "bg-red-500 text-white" : "bg-white/20 text-white hover:bg-white/30"
          }`}
        >
          {isVideoOff ? "📷" : "📹"}
        </button>
      </div>
    </div>
  );
}
