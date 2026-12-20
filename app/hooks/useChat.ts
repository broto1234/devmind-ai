
import { useEffect, useState } from "react";

export type Message = {
  role: "user" | "assistant";
  content: string;
};

export type Conversation = {
  geminiInteractionId: string;
  title: string;
  createdAt: string;
};

type ChatUser = {
  id: string;
  email: string;
};

export function useChat(user: ChatUser | null) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function fetchConversations() {
      try {
        const response = await fetch("/api/conversations");
        if (!response.ok || cancelled) return;

        const data = await response.json();

        if (!cancelled) {
          setConversations(data.conversations ?? []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch conversations:", error);
        }
      }
    }

    fetchConversations();

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function sendMessage(user: ChatUser | null) {
    if (!message.trim() || loading) return;

    if (!user) {
      setMessages((previous) => [
        ...previous,
        { role: "user", content: message },
        {
          role: "assistant",
          content:
            "Please log in or create an account to start chatting with DevMind AI.",
        },
      ]);

      setMessage("");
      return;
    }

    setLoading(true);

    const userMessage: Message = {
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setMessage("");

    setMessages((previous) => [
      ...previous,
      { role: "assistant", content: "" },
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

  // Handles fetching messages and updating chat state.
  async function selectConversation(conversation: Conversation) {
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

  function newChat() {
    if (loading) return;

    setConversationId(null);
    setMessages([]);
    setMessage("");
  }

  return {
    message,
    setMessage,
    messages,
    setMessages,
    conversationId,
    setConversationId,
    conversations: user ? conversations : [],
    setConversations,
    loading,
    setLoading,
    sendMessage,
    selectConversation,
    newChat,
  };
}