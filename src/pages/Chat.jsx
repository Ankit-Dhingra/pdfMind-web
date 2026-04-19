import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import UploadPanel from "../components/UploadPanel";
import MessageList from "../components/MessageList";
import ChatInput from "../components/ChatInput";
import { useToast } from "../context/ToastContext";

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch sidebar chat list
  const fetchChats = async () => {
    try {
      const res = await api.get("/chats");
      setChats(res.data.data.chats);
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
    navigate("/app");
    setMessages([]);
    setCurrentChat(null);
  };

  const handleDeleteChat = (deletedChatId) => {
    setChats((prev) => prev.filter((c) => c._id !== deletedChatId));
  };

  const handleAsk = async (question) => {
    if (!chatId || streaming) return;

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
      />

      <div className="flex-1 lg:ml-64 flex flex-col h-screen">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-700 bg-gray-800">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-400 hover:text-white transition-colors"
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

        {!chatId ? (
          <UploadPanel onUploadSuccess={fetchChats} />
        ) : (
          <>
            {/* Desktop chat header */}
            <div className="hidden lg:block px-6 py-3 border-b border-gray-700 bg-gray-800 shrink-0">
              <p className="text-white font-medium text-sm truncate">
                {currentChat?.pdfName || "Loading..."}
              </p>
            </div>

            <MessageList
              messages={messages}
              streaming={streaming}
              streamingMessage={streamingMessage}
            />
            <ChatInput onSend={handleAsk} disabled={streaming} />
          </>
        )}
      </div>
    </div>
  );
}
