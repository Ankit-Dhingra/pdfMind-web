import ReactMarkdown from "react-markdown";

const formatContent = (content) => {
  // Split answer and sources
  const sourceIndex = content.indexOf("Sources:");
  if (sourceIndex === -1) return { answer: content, sources: null };

  const answer = content.slice(0, sourceIndex).trim();
  const sourcesRaw = content.slice(sourceIndex).trim();
  return { answer, sources: sourcesRaw };
};

const SourceBlock = ({ content }) => {
  const lines = content
    .split("\n")
    .filter((l) => l.trim().startsWith("-") || l.trim().startsWith("*"));

  return (
    <div className="mt-3 pt-3 border-t border-gray-600">
      <p className="text-xs font-semibold text-blue-400 mb-2 uppercase tracking-wide">
        Sources
      </p>
      <div className="space-y-1.5">
        {lines.map((line, i) => {
          const clean = line.replace(/^[-*]\s*/, "").trim();
          return (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-gray-400 bg-gray-800 rounded-lg px-3 py-2"
            >
              <span className="text-blue-500 mt-0.5 shrink-0">📄</span>
              <span>{clean}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function MessageBubble({ role, content, isStreaming }) {
  const isUser = role === "user";
  const { answer, sources } = isUser
    ? { answer: content, sources: null }
    : formatContent(content);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-1 mr-2">
          AI
        </div>
      )}

      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-gray-700 text-gray-100 rounded-bl-sm"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{answer}</p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                code: ({ inline, children }) =>
                  inline ? (
                    <code className="bg-gray-800 text-blue-300 px-1.5 py-0.5 rounded text-xs font-mono">
                      {children}
                    </code>
                  ) : (
                    <pre className="bg-gray-800 rounded-lg p-3 overflow-x-auto my-2">
                      <code className="text-blue-300 text-xs font-mono">{children}</code>
                    </pre>
                  ),
                ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="text-gray-200">{children}</li>,
                strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>,
                h1: ({ children }) => <h1 className="text-white font-bold text-base mb-2">{children}</h1>,
                h2: ({ children }) => <h2 className="text-white font-bold text-sm mb-2">{children}</h2>,
                h3: ({ children }) => <h3 className="text-white font-semibold text-sm mb-1">{children}</h3>,
              }}
            >
              {answer}
            </ReactMarkdown>

            {sources && <SourceBlock content={sources} />}

            {isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-gray-400 ml-0.5 animate-pulse rounded-sm" />
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-1 ml-2">
          U
        </div>
      )}
    </div>
  );
}