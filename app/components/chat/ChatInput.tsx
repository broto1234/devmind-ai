"use client";

type ChatInputProps = {
  message: string;
  loading: boolean;
  onMessageChange: (value: string) => void;
  onSendMessage: () => void;
};

export default function ChatInput({
  message,
  loading,
  onMessageChange,
  onSendMessage,
}: ChatInputProps) {
  return (
    <div className="shrink-0 px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-2 text-xs text-gray-400">
          DevMind AI can make mistakes. Consider checking important information.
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
            placeholder="Ask DevMind AI something..."
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}