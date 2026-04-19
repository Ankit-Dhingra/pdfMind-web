import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

export default function MessageList({ messages, streaming, streamingMessage }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingMessage]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
      {messages.length === 0 && !streaming && (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-600 text-sm">Ask anything about your PDF</p>
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble key={msg._id} role={msg.role} content={msg.content} />
      ))}

      {/* Streaming bubble */}
      {streaming && (
        <MessageBubble
          role="assistant"
          content={streamingMessage}
          isStreaming={true}
        />
      )}

      <div ref={bottomRef} />
    </div>
  );
}