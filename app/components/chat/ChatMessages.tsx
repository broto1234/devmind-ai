"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type Message = {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

type ChatMessagesProps = {
  messages: Message[];
  loading: boolean;
};

function formatMessageTime(createdAt?: string) {
  if (!createdAt) return null;

  return new Date(createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatMessages({
  messages,
  loading,
}: ChatMessagesProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        {messages.length === 0 && (
          <div className="mt-4 text-center">
            <div className="mx-auto mb-4 max-w-3xl rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
              <strong>Using free hosting?</strong>
              <p className="mt-1 text-xs">
                DevMind AI runs on free services, so it may take a little
                longer to load or respond, especially after inactivity.
                Thanks for your patience!
              </p>
            </div>

            <h2 className="mb-2 text-2xl font-bold text-gray-800 sm:text-3xl">
              Chat area
            </h2>

            <p className="text-sm text-gray-500 sm:text-base">
              Your messages and AI responses appear here.
            </p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`wrap-break-word rounded-xl px-3 py-2 sm:px-4 ${
              msg.role === "user"
                ? "ml-auto w-fit max-w-[85%] bg-blue-100"
                : "mr-auto w-fit max-w-[85%] bg-white shadow-sm"
            }`}
          >
            <strong className="text-sm font-semibold">
              {msg.role === "user" ? "You" : "DevMind AI"}
            </strong>

            {msg.role === "assistant" && loading && !msg.content ? (
              <p className="mt-2 animate-pulse text-sm text-gray-500">
                DevMind AI is thinking...
              </p>
            ) : msg.role === "assistant" ? (
              <div className="mt-2 min-w-0 max-w-full wrap-break-word text-xs sm:text-sm">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="mb-3 mt-5 text-2xl font-bold">{children}</h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="mb-2 mt-4 text-xl font-bold">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="mb-2 mt-3 text-lg font-semibold">{children}</h3>
                    ),
                    p: ({ children }) => (
                      <p className="mb-3 leading-7">{children}</p>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-bold text-gray-900">{children}</strong>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-3 ml-6 list-disc space-y-1">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 ml-6 list-decimal space-y-1">{children}</ol>
                    ),
                    li: ({ children }) => (
                      <li className="pl-1 leading-7">{children}</li>
                    ),
                    pre: ({ children }) => (
                      <pre className="my-3 max-w-full overflow-x-auto rounded-lg bg-gray-900 p-3 text-sm text-gray-100">
                        {children}
                      </pre>
                    ),
                    code: ({ children, className }) => (
                      <code className={`${className ?? ""} wrap-break-word`}>
                        {children}
                      </code>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="my-3 border-l-4 border-blue-400 pl-4 italic text-gray-600">
                        {children}
                      </blockquote>
                    ),
                    table: ({ children }) => (
                      <div className="my-3 max-w-full overflow-x-auto">
                        <table className="w-full border-collapse text-sm">{children}</table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border border-gray-300 bg-gray-100 px-3 py-2 text-left font-semibold">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-gray-300 px-3 py-2">{children}</td>
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="mt-2 whitespace-pre-wrap text-xs sm:text-sm">
                {msg.content}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}