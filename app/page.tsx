
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChatSidebar, { type Conversation } from "./components/chat/ChatSidebar";
import ChatHeader from "./components/chat/ChatHeader";
import ChatMessages from "./components/chat/ChatMessages";
import ChatInput from "./components/chat/ChatInput";
import { useChat } from "./hooks/useChat";
import { useAuth } from "./hooks/useAuth";

export default function Home() {
  const { user, logout } = useAuth();

  const {
    message,
    setMessage,
    messages,
    conversationId,
    conversations,
    loading,
    mode,
    changeMode,
    sendMessage,
    selectConversation,
    newChat,
  } = useChat(user);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const router = useRouter();

  async function handleLogout() {
    const success = await logout();

    if (success) {
      router.push("/login");
      router.refresh();
    }
  }

  function handleNewChat() {
    newChat();
    setShowMobileSidebar(false);
  }

  function handleSelectConversation(conversation: Conversation) {
    if (loading) return;

    setShowMobileSidebar(false);
    selectConversation(conversation);
  }

  return (
    <main className="flex h-dvh overflow-hidden bg-gray-50 md:p-4">
      <ChatSidebar
        conversations={conversations}
        conversationId={conversationId}
        loading={loading}
        isOpen={showMobileSidebar}
        onClose={() => setShowMobileSidebar(false)}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
      />

      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          user={user}
          showUserMenu={showUserMenu}
          onToggleUserMenu={() =>
            setShowUserMenu((previous) => !previous)
          }
          onLogout={handleLogout}
          onOpenSidebar={() => setShowMobileSidebar(true)}
        />

        <ChatMessages messages={messages} loading={loading} />

        <ChatInput
          message={message}
          loading={loading}
          mode={mode}
          onModeChange={changeMode}
          onMessageChange={setMessage}
          onSendMessage={() => sendMessage(user)}
        />
      </section>
    </main>
  );
}