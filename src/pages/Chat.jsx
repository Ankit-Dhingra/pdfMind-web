import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import UploadPanel from "../components/UploadPanel";
import MessageList from "../components/MessageList";
import ChatInput from "../components/ChatInput";
import DemoLimitModal from "../components/DemoLimitModal";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, refreshUser } = useAuth();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Demo limit modal state
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");

  const handleLimitReached = (msg) => {
    setLimitMessage(msg || "You have reached the demo limit. Please create a free account to continue!");
    setShowLimitModal(true);
  };

  // Fetch sidebar chat list
  const fetchChats = async () => {
    try {
      const res = await api.get("/chats");
      setChats(res.data.data.chats);
      refreshUser?.();
    } catch (err) {
      console.error("Failed to fetch chats", err);
    }
  };

  // Fetch messages for active chat
  const fetchMessages = async (id) => {
    try {
      const res = await api.get(`/chats/${id}`);
      setMessages(res.data.data.messages);
      setCurrentChat(res.data.data.chat);
      refreshUser?.();
    } catch (err) {
      console.error("Failed to fetch messages", err);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (chatId) {
      fetchMessages(chatId);
    } else {
      setMessages([]);
      setCurrentChat(null);
    }
  }, [chatId]);

  const handleNewChat = () => {
    if (user?.isGuest && chats.length >= 1) {
      handleLimitReached("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!");
      return;
    }
    navigate("/app");
    setMessages([]);
    setCurrentChat(null);
  };

  const handleDeleteChat = (deletedChatId) => {
    setChats((prev) => prev.filter((c) => c._id !== deletedChatId));
    refreshUser?.();
  };

  const guestQuestionsCount = user?.isGuest
    ? messages.filter((m) => m.role === "user").length
    : 0;

  const handleAsk = async (question) => {
    if (!chatId || streaming) return;

    if (user?.isGuest && guestQuestionsCount >= 2) {
      handleLimitReached("You've asked 2 questions in demo mode. Create a free account or sign in to continue chatting!");
      return;
    }

    // Optimistically add user message
    const userMsg = { role: "user", content: question, _id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);
    setStreamingMessage("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/chats/${chatId}/messages/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ question }),
        },
      );

      if (response.status === 403) {
        const errorData = await response.json();
        setMessages((prev) => prev.filter((m) => m._id !== userMsg._id));
        handleLimitReached(errorData.message);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split("\n").filter((l) => l.startsWith("data:"));

        for (const line of lines) {
          try {
            const json = JSON.parse(line.replace("data: ", ""));
            if (json.done) break;
            if (json.chunk) {
              fullResponse += json.chunk;
              setStreamingMessage(fullResponse);
            }
          } catch {
            // skip malformed chunk
          }
        }
      }

      // Add final assistant message
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: fullResponse, _id: Date.now() + 1 },
      ]);
      refreshUser?.();
    } catch (err) {
      showToast("Something went wrong. Please try again.");
      console.error("Stream error", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Something went wrong. Please try again.",
          _id: Date.now() + 1,
        },
      ]);
    } finally {
      setStreaming(false);
      setStreamingMessage("");
    }
  };

  return (
    <div className="flex h-screen bg-gray-800 overflow-hidden">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        chats={chats}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLimitReached={handleLimitReached}
      />

      <div className="flex-1 lg:ml-64 flex flex-col h-screen">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-gray-700 bg-gray-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-400 hover:text-white transition-colors shrink-0"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <p className="text-white text-sm font-medium truncate">
              {currentChat?.pdfName || "PdfMind"}
            </p>
          </div>
          {user?.isGuest && (
            <button
              onClick={() => handleLimitReached("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!")}
              className="text-blue-400 hover:text-blue-300 text-xs font-medium shrink-0 ml-2 cursor-pointer"
            >
              Unlock unlimited
            </button>
          )}
        </div>

        {!chatId ? (
          <UploadPanel
            onUploadSuccess={fetchChats}
            onLimitReached={handleLimitReached}
          />
        ) : (
          <>
            {/* Desktop chat header */}
            <div className="hidden lg:flex items-center justify-between px-6 py-3 border-b border-gray-700 bg-gray-800 shrink-0">
              <p className="text-white font-medium text-sm truncate">
                {currentChat?.pdfName || "Loading..."}
              </p>
              {user?.isGuest && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    Demo: {guestQuestionsCount}/2 questions used
                  </span>
                  <button
                    onClick={() => handleLimitReached("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!")}
                    className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                  >
                    Unlock unlimited
                  </button>
                </div>
              )}
            </div>

            <MessageList
              messages={messages}
              streaming={streaming}
              streamingMessage={streamingMessage}
            />

            {user?.isGuest && guestQuestionsCount >= 2 && (
              <div className="mx-4 mb-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between">
                <p className="text-xs text-amber-300">
                  ⚡ You have used your 2 free demo questions for this document.
                </p>
                <button
                  onClick={() => handleLimitReached("You have already uploaded 1 PDF in demo mode. Please create a free account or sign in for unlimited uploads!")}
                  className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Sign Up Free
                </button>
              </div>
            )}

            <ChatInput
              onSend={handleAsk}
              disabled={streaming || (user?.isGuest && guestQuestionsCount >= 2)}
            />
          </>
        )}
      </div>

      {/* Demo Limit Modal */}
      <DemoLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        message={limitMessage}
      />
    </div>
  );
}
