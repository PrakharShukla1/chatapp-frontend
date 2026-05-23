// src/pages/ChatPage.js - Main Chat Layout

import React, {
  useState,
  useEffect,
  useCallback,
} from "react";

import Sidebar from "../components/sidebar/Sidebar";
import ChatWindow from "../components/chat/ChatWindow";
import VideoCall from "../components/video/VideoCall";
import IncomingCall from "../components/video/IncomingCall";
import ProfileModal from "../components/profile/ProfileModal";
import StatusViewer from "../components/status/StatusViewer";

import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";

import api from "../utils/api";

export default function ChatPage() {

  const { user } = useAuth();

  const { socket } = useSocket();

  const [conversations, setConversations] =
    useState([]);

  const [activeConversation, setActiveConversation] =
    useState(null);

  const [messages, setMessages] =
    useState([]);

  const [showProfile, setShowProfile] =
    useState(false);

  const [showStatusViewer, setShowStatusViewer] =
    useState(null);

  const [loadingMessages, setLoadingMessages] =
    useState(false);

  // Video call state
  const [callState, setCallState] =
    useState(null);

  const [incomingCall, setIncomingCall] =
    useState(null);

  // Mobile state
  const [showChat, setShowChat] =
    useState(false);

  // ─────────────────────────────────────────────
  // Load conversations
  // ─────────────────────────────────────────────
  const loadConversations =
    useCallback(async () => {

      try {

        const res = await api.get(
          "/conversations"
        );

        setConversations(res.data);

      } catch (err) {

        console.error(
          "Failed to load conversations:",
          err
        );
      }

    }, []);

  useEffect(() => {

    loadConversations();

  }, [loadConversations]);

  // ─────────────────────────────────────────────
  // Load messages
  // ─────────────────────────────────────────────
  const loadMessages =
    useCallback(async (conversationId) => {

      setLoadingMessages(true);

      try {

        const res = await api.get(
          `/messages/${conversationId}`
        );

        setMessages(res.data);

        // mark as seen
        await api.put(
          `/messages/seen/${conversationId}`
        );
        // reload fresh updated messages
const updatedRes = await api.get(
  `/messages/${conversationId}`
);
 setMessages(updatedRes.data);

      } catch (err) {

        console.error(
          "Failed to load messages:",
          err
        );

      } finally {

        setLoadingMessages(false);
      }

    }, []);

  // ─────────────────────────────────────────────
  // Select conversation
  // ─────────────────────────────────────────────
  const selectConversation =
    useCallback((conversation) => {

      setActiveConversation(conversation);

      setShowChat(true);

      if (conversation) {

        loadMessages(conversation._id);
         // instantly mark as seen
    api.put(`/messages/seen/${conversation._id}`);
      }

    }, [loadMessages]);

  // ─────────────────────────────────────────────
// SOCKET EVENTS
// ─────────────────────────────────────────────
useEffect(() => {

  if (!socket) return;

  // ─── RECEIVE MESSAGE ───────────────────────
  socket.on(
    "receive_message",
    (message) => {

      // update active chat instantly
      setMessages((prev) => {

        const exists = prev.find(
          (m) => m._id === message._id
        );

        if (exists) return prev;

        return [...prev, message];
      });

      // update sidebar instantly
      setConversations((prev) => {

        const updated = prev.map((c) => {

          if (
            c._id ===
            message.conversationId
          ) {

            return {
              ...c,
              lastMessage: message,
              updatedAt:
                message.createdAt,
            };
          }

          return c;
        });

        updated.sort(
          (a, b) =>
            new Date(b.updatedAt) -
            new Date(a.updatedAt)
        );

        return [...updated];
      });

      // instantly mark seen if chat open
      if (
        activeConversation &&
        activeConversation._id ===
          message.conversationId
      ) {

        api.put(
          `/messages/seen/${message.conversationId}`
        );
      }
    }
  );

 socket.on(
  "message_status_update",
  ({ messageId, status }) => {

    setMessages((prev) =>
      prev.map((m) =>
        m._id.toString() ===
        messageId.toString()
          ? {
              ...m,
              status,
            }
          : m
      )
    );
  }
);

  // ─── MESSAGE DELETED ──────────────────────
  socket.on(
    "message_deleted",
    ({ messageId, deleteFor }) => {

      if (deleteFor === "everyone") {

        setMessages((prev) =>
          prev.map((m) =>
            m._id === messageId
              ? {
                  ...m,
                  isDeletedForEveryone:
                    true,
                  message:
                    "This message was deleted",
                }
              : m
          )
        );
      }
    }
  );

  // ─── MESSAGE EDITED ───────────────────────
  socket.on(
    "message_edited",
    ({ messageId, newMessage }) => {

      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId
            ? {
                ...m,
                message: newMessage,
                isEdited: true,
              }
            : m
        )
      );
    }
  );

  // ─── INCOMING CALL ────────────────────────
  socket.on(
    "incoming_call",
    ({
      callerId,
      callerInfo,
      offer,
    }) => {

      setIncomingCall({
        callerId,
        callerInfo,
        offer,
      });
    }
  );

  socket.on(
    "call_rejected",
    () => {

      setCallState(null);
    }
  );

  socket.on(
    "call_ended",
    () => {

      setCallState(null);

      setIncomingCall(null);
    }
  );

  return () => {

    socket.off("receive_message");

    socket.off("messages_seen");

    socket.off("message_deleted");

    socket.off("message_edited");

    socket.off("incoming_call");

    socket.off("call_rejected");

    socket.off("call_ended");
  };

}, [socket, activeConversation]);
  // ─────────────────────────────────────────────
  // Start Call
  // ─────────────────────────────────────────────
  const startCall = (targetUser) => {

    setCallState({
      type: "outgoing",
      targetUser,
    });
  };

  // ─────────────────────────────────────────────
  // Accept Call
  // ─────────────────────────────────────────────
  const acceptCall = () => {

    setCallState({
      type: "active",
      ...incomingCall,
    });

    setIncomingCall(null);
  };

  // ─────────────────────────────────────────────
  // Reject Call
  // ─────────────────────────────────────────────
  const rejectCall = () => {

    if (incomingCall) {

      socket?.emit(
        "call_rejected",
        {
          callerId:
            incomingCall.callerId,
        }
      );
    }

    setIncomingCall(null);
  };

  // ─────────────────────────────────────────────
  // End Call
  // ─────────────────────────────────────────────
  const endCall = () => {

    setCallState(null);

    setIncomingCall(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-dark-bg dark:bg-dark-bg bg-light-bg">

      {/* Sidebar */}
      <div
        className={`${
          showChat
            ? "hidden md:flex"
            : "flex"
        } w-full md:w-80 lg:w-96 flex-shrink-0`}
      >

        <Sidebar
          conversations={conversations}
          activeConversation={
            activeConversation
          }
          onSelectConversation={
            selectConversation
          }
          onNewConversation={
            loadConversations
          }
          onShowProfile={() =>
            setShowProfile(true)
          }
          onShowStatus={(statusData) =>
            setShowStatusViewer(
              statusData
            )
          }
        />
      </div>

      {/* Chat Window */}
      <div
        className={`${
          !showChat
            ? "hidden md:flex"
            : "flex"
        } flex-1 flex-col`}
      >

        {activeConversation ? (

          <ChatWindow
            conversation={
              activeConversation
            }
            messages={messages}
            setMessages={setMessages}
            loading={loadingMessages}
            onBack={() =>
              setShowChat(false)
            }
            onStartCall={startCall}
          />

        ) : (

          <EmptyState />

        )}
      </div>

      {/* Video Call */}
      {callState && (

        <VideoCall
          callState={callState}
          onEnd={endCall}
          socket={socket}
          currentUser={user}
        />
      )}

      {/* Incoming Call */}
      {incomingCall && !callState && (

        <IncomingCall
          caller={
            incomingCall.callerInfo
          }
          onAccept={acceptCall}
          onReject={rejectCall}
        />
      )}

      {/* Profile Modal */}
      {showProfile && (

        <ProfileModal
          onClose={() =>
            setShowProfile(false)
          }
        />
      )}

      {/* Status Viewer */}
      {showStatusViewer && (

        <StatusViewer
          statusData={
            showStatusViewer
          }
          onClose={() =>
            setShowStatusViewer(null)
          }
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────
function EmptyState() {

  return (
    <div className="flex-1 flex flex-col items-center justify-center dark:bg-dark-chat bg-light-chat">

      <div className="text-center space-y-4">

        <div className="w-24 h-24 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto">

          <span className="text-5xl">
            💬
          </span>
        </div>

        <h2 className="text-xl font-semibold dark:text-white text-gray-700">
          ChatApp
        </h2>

        <p className="dark:text-gray-400 text-gray-500 max-w-xs">
          Select a conversation or search
          for someone to start chatting
        </p>
      </div>
    </div>
  );
}