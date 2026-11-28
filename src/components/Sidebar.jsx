import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";

export default function Sidebar({ chats, onNewChat, onDeleteChat, isOpen, onClose, onLimitReached }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { chatId } = useParams();
  const [deletingId, setDeletingId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleNewChatClick = () => {
    if (user?.isGuest && chats.length >= 1) {
      onLimitReached?.("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!");
      return;
    }
    onNewChat();
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await api.delete(`/chats/${id}`);
      onDeleteChat(id);
      showToast("Chat deleted", "success");
      if (chatId === id) navigate("/app");
    } catch (err) {
      showToast("Failed to delete chat");
      console.error("Delete failed", err);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  return (
    <div
      className={`w-64 h-screen bg-gray-900 border-r border-gray-700 flex flex-col fixed left-0 top-0 z-30 transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Mobile close button */}
      <button
        onClick={onClose}
        className="lg:hidden absolute top-3 right-3 text-gray-500 hover:text-white transition-colors"
      >
        ✕
      </button>

      {/* Logo */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-white font-bold text-xl">PdfMind</h1>
        <p className="text-gray-500 text-xs mt-0.5">Chat with your PDFs</p>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={handleNewChatClick}
          className="w-full flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <span className="text-lg leading-none">+</span>
          New Chat
        </button>
      </div>

      {/* Guest Status Banner */}
      {user?.isGuest && (
        <div className="mx-3 mb-2 p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 mb-1">
            <span>⚡ Demo Mode</span>
            <button
              onClick={() => onLimitReached?.("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!")}
              className="text-amber-300 hover:text-white underline text-[11px]"
            >
              Sign up
            </button>
          </div>
          <p className="text-[11px] text-gray-400">
            {chats.length >= 1 ? "1/1 PDF uploaded" : "0/1 PDF uploaded"} • Max 2 questions
          </p>
        </div>
      )}

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {chats.length === 0 ? (
          <p className="text-gray-600 text-xs text-center mt-6">No chats yet</p>
        ) : (
          <div className="space-y-1">
            <p className="text-gray-600 text-xs px-2 py-1">Recent</p>
            {chats.map((chat) => (
              <div
                key={chat._id}
                onMouseEnter={() => setHoveredId(chat._id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  chatId === chat._id
                    ? "bg-gray-700 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`}
                onClick={() => {
                  navigate(`/chat/${chat._id}`);
                  onClose?.();
                }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm truncate">{chat.pdfName}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{formatDate(chat.createdAt)}</p>
                </div>

                {(hoveredId === chat._id || deletingId === chat._id) && (
                  <button
                    onClick={(e) => handleDelete(e, chat._id)}
                    disabled={deletingId === chat._id}
                    className="ml-2 shrink-0 text-gray-500 hover:text-red-400 transition-colors disabled:opacity-50"
                  >
                    {deletingId === chat._id ? (
                      <div className="w-3.5 h-3.5 border border-gray-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-3 border-t border-gray-700">
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-7 h-7 rounded-full ${user?.isGuest ? "bg-amber-600" : "bg-blue-600"} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
              {user?.isGuest ? "G" : (user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase())}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm truncate">{user?.name || user?.email}</p>
              <p className="text-gray-500 text-xs truncate">{user?.isGuest ? "Guest Demo" : user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-gray-500 hover:text-red-400 text-xs ml-2 shrink-0 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
