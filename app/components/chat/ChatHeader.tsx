"use client";

import Link from "next/link";

type User = {
  id: string;
  email: string;
};

type ChatHeaderProps = {
  user: User | null;
  showUserMenu: boolean;
  onToggleUserMenu: () => void;
  onLogout: () => void;
  onOpenSidebar: () => void;
};

export default function ChatHeader({
  user,
  showUserMenu,
  onToggleUserMenu,
  onLogout,
  onOpenSidebar,
}: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between p-3 md:justify-end md:p-4">
      <button
        onClick={onOpenSidebar}
        aria-label="Open conversation menu"
        aria-expanded={false}
        className="rounded-lg p-2 text-xl text-gray-700 hover:bg-gray-200 md:hidden"
      >
        ☰
      </button>

      <nav className="flex items-center gap-3 md:gap-4">
        {user ? (
          <div className="relative">
            <button
              onClick={onToggleUserMenu}
              className="max-w-40 truncate rounded-lg bg-blue-500 px-3 py-2 text-sm text-white hover:bg-blue-400 md:px-4"
            >
              User: {user.email.split("@")[0]}
            </button>

            {showUserMenu && (
              <div className="absolute right-0 z-10 mt-2 w-32 rounded-lg border bg-white p-2 shadow-lg">
                <button
                  onClick={onLogout}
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
              className="text-sm text-blue-600 hover:underline"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="text-sm text-blue-600 hover:underline"
            >
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}