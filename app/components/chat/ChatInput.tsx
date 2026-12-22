
"use client";

type ChatInputProps = {
  message: string;
  loading: boolean;
  mode: "chat" | "documents";
  onModeChange: (mode: "chat" | "documents") => void;
  onMessageChange: (value: string) => void;
  onSendMessage: () => void;
};

export default function ChatInput({
  message,
  loading,
  mode,
  onModeChange,
  onMessageChange,
  onSendMessage,
}: ChatInputProps) {
  return (
    <div className="shrink-0 px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="mx-auto max-w-3xl text-center">

        {/* Chat mode selector */}
        <div className="mb-3 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => onModeChange("chat")}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === "chat"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            } disabled:opacity-50`}
          >
            💬 Normal Chat
          </button>

          <button
            type="button"
            onClick={() => onModeChange("documents")}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === "documents"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            } disabled:opacity-50`}
          >
            📄 Ask My Documents
          </button>
        </div>

        <p className="mb-2 text-xs text-gray-400">
          {mode === "documents"
            ? "Answers are based on your uploaded documents."
            : "DevMind AI can make mistakes. Consider checking important information."}
        </p>

        <div className="mx-auto flex max-w-3xl items-end gap-3">
          <textarea
            value={message}
            onChange={(event) => onMessageChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSendMessage();
              }
            }}
            disabled={loading}
            className="min-h-12 min-w-0 flex-1 resize-none rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-blue-500 disabled:opacity-60 sm:text-base"
            placeholder={
              mode === "documents"
                ? "Ask a question about your documents..."
                : "Ask DevMind AI something..."
            }
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}