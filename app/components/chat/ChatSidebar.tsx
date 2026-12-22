
"use client";

import Link from "next/link";

export type Conversation = {
  geminiInteractionId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  mode: "chat" | "documents";
};

type ChatSidebarProps = {
  conversations: Conversation[];
  conversationId: string | null;
  loading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversation: Conversation) => void;
};

function formatConversationTime(updatedAt: string) {
  return new Date(updatedAt).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatSidebar({
  conversations,
  conversationId,
  loading,
  isOpen,
  onClose,
  onNewChat,
  onSelectConversation,
}: ChatSidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          aria-label="Close conversation menu"
          onClick={onClose}
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 max-w-[85vw] flex-col bg-gray-100 p-4 shadow-xl transition-transform duration-200 md:static md:z-auto md:w-72 md:max-w-none md:translate-x-0 md:rounded-xl md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">DevMind AI</h1>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-200 md:hidden"
          >
            ✕
          </button>
        </div>

        <div className="my-8 flex items-start gap-2">
          <button
            onClick={onNewChat}
            disabled={loading}
            className="shrink-0 rounded-lg bg-blue-600 px-4 py-3 text-left font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            + New Chat
          </button>
        </div>

        <Link
          href="/documents"
          onClick={onClose}
          className="mb-6 block rounded-lg px-4 py-3 font-medium text-gray-700 hover:bg-gray-200"
        >
          📁 Documents
        </Link>

        <h2 className="mb-3 text-sm font-semibold text-gray-600">
          Conversation History
        </h2>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-sm text-gray-500">
              No conversations yet.
            </p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation.geminiInteractionId}
                onClick={() => onSelectConversation(conversation)}
                disabled={loading}
                className={`block w-full rounded-lg p-3 text-left text-sm hover:bg-gray-200 disabled:opacity-50 ${
                  conversationId === conversation.geminiInteractionId
                    ? "bg-gray-200 font-medium"
                    : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {conversation.title}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {conversation.mode === "documents"
                      ? "📄 Ask My Documents"
                      : "💬 Normal Chat"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatConversationTime(conversation.updatedAt)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}