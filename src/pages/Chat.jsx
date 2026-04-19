import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import UploadPanel from "../components/UploadPanel";
import MessageList from "../components/MessageList";
import ChatInput from "../components/ChatInput";

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");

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
    navigate("/");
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
        `http://localhost:5000/api/chats/${chatId}/messages/ask`,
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
      <Sidebar
        chats={chats}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />

      {/* Main Panel */}
      <div className="flex-1 ml-64 flex flex-col h-screen">
        {!chatId ? (
          <UploadPanel onUploadSuccess={fetchChats} />
        ) : (
          <>
            {/* Chat Header */}
            <div className="px-6 py-3 border-b border-gray-700 bg-gray-800 shrink-0">
              <p className="text-white font-medium text-sm truncate">
                {currentChat?.pdfName || "Loading..."}
              </p>
            </div>

            {/* Messages */}
            <MessageList
              messages={messages}
              streaming={streaming}
              streamingMessage={streamingMessage}
            />

            {/* Input */}
            <ChatInput onSend={handleAsk} disabled={streaming} />
          </>
        )}
      </div>
    </div>
  );
}
