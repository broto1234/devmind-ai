"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Conversation = {
  geminiInteractionId: string;
  title: string;
  createdAt: string;
};

type User = {
  id: string;
  email: string;
};

export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const router = useRouter();

  useEffect(() => {
    async function fetchConversations() {
      try {
        const response = await fetch("/api/conversations");
        if (!response.ok) return;

        const data = await response.json();
        setConversations(data.conversations ?? []);
      } catch (error) {
        console.error("Failed to fetch conversations:", error);
      }
    }

    fetchConversations();
  }, []);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me");
        if (!response.ok) return;

        const data = await response.json();
        setUser(data.user);
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    }

    fetchUser();
  }, []);

  async function sendMessage() {
    if (!message.trim() || loading) return;

    setLoading(true);

    const userMessage: Message = {
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setMessage("");

    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content: "",
      },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationId,
        }),
      });

      if (!response.ok) {
        setMessages((previous) => [
          ...previous.slice(0, -1),
          {
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
          },
        ]);
        return;
      }

      const reader = response.body?.getReader();

      if (!reader) return;

      const decoder = new TextDecoder();
      let content = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          if (event.startsWith("event: interaction")) {
            const dataLine = event
              .split("\n")
              .find((line) => line.startsWith("data:"));

            if (dataLine) {
              const data = JSON.parse(
                dataLine.replace("data:", "").trim(),
              );

              setConversationId(data.id);

              setConversations((previous) => {
                const exists = previous.some(
                  (conversation) =>
                    conversation.geminiInteractionId === data.id,
                );

                if (exists) return previous;

                return [
                  {
                    geminiInteractionId: data.id,
                    title: userMessage.content.trim().slice(0, 60),
                    createdAt: new Date().toISOString(),
                  },
                  ...previous,
                ];
              });
            }
          }

          if (event.startsWith("event: text")) {
            const dataLine = event
              .split("\n")
              .find((line) => line.startsWith("data:"));

            if (dataLine) {
              const text = JSON.parse(
                dataLine.replace("data:", "").trim(),
              );

              content += text;

              setMessages((previous) =>
                previous.map((msg, index) => {
                  if (index === previous.length - 1) {
                    return { ...msg, content };
                  }

                  return msg;
                }),
              );
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat request failed:", error);

      setMessages((previous) => [
        ...previous.slice(0, -1),
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  function handleNewChat() {
    if (loading) return;

    setConversationId(null);
    setMessages([]);
    setMessage("");
  }

  async function handleSelectConversation(conversation: Conversation) {
    if (loading) return;

    setConversationId(conversation.geminiInteractionId);
    setMessages([]);

    try {
      const response = await fetch(
        `/api/conversations/${conversation.geminiInteractionId}/messages`,
      );

      if (!response.ok) {
        throw new Error("Failed to load conversation messages");
      }

      const data = await response.json();

      setMessages(data.messages);
    } catch (error) {
      console.error("Failed to load conversation:", error);
    }
  }

  return (
    <main className="flex h-screen overflow-hidden p-10">

      {/* Sidebar */}
      <aside className="flex w-72 shrink-0 flex-col p-4">

        <h1 className="mb-6 text-2xl font-bold">
          DevMind AI
        </h1>

        <button
          onClick={handleNewChat}
          disabled={loading}
          className="my-8 rounded-lg bg-blue-600 px-4 py-3 text-left font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          + New Chat
        </button>

        <h2 className="mb-3 text-sm font-semibold text-gray-600">
          Conversation History
        </h2>

        <div className="flex-1 space-y-2 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-sm text-gray-500">
              No conversations yet.
            </p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation.geminiInteractionId}
                onClick={() => handleSelectConversation(conversation)}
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

                  {/* <p className="mt-1 text-xs text-gray-500">
                    {new Date(conversation.createdAt).toLocaleString()}
                  </p> */}
                </div>
              </button>
            ))
          )}
        </div>

      </aside>

      {/* Main Chat Area */}
      <section className="flex min-w-0 flex-1 flex-col">

        {/* Top Navigation */}
        <header className="flex items-center justify-end p-4">

          <nav className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-400"
                >
                  User: {user.email.split("@")[0]}
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 z-10 mt-2 w-32 rounded-lg border bg-white p-2 shadow-lg">
                    <button
                      onClick={handleLogout}
                      className="w-full rounded p-2 text-left text-red-600 hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-blue-600 hover:underline"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="text-blue-600 hover:underline"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </header>

        {/* Messages */}
        <div className="overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.length === 0 && (
              <div className="mt-4 text-center">
                <h2 className="mb-2 text-3xl font-bold text-gray-800">
                  Chat area
                </h2>
                <p className="text-gray-500">
                  Your messages and AI responses appear here.
                </p>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`rounded-xl p-4 ${
                  msg.role === "user"
                    ? "ml-auto max-w-[85%] bg-blue-100"
                    : "mr-auto max-w-[85%] bg-white shadow-sm"
                }`}
              >
                <strong>
                  {msg.role === "user" ? "You" : "DevMind AI"}
                </strong>

                <p className="mt-2 whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            ))}

          </div>
        </div>

        {/* Message Input */}
        <div className="">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs text-gray-400">
              DevMind AI can make mistakes. Consider checking important information.
            </p>
            <div className="mx-auto flex max-w-3xl items-end gap-3">
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                className="min-h-12 flex-1 resize-none rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
                placeholder="Ask DevMind AI something..."
                rows={2}
              />
            </div>
          </div>
        </div>

      </section>
    </main>
  );
}