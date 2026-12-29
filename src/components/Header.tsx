import type { User } from 'firebase/auth';
import { LogIn, LogOut } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({ user, authLoading, onSignIn, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0"
          aria-label="M48 Studio Home"
        >
          M<span className="text-[#DC141C] mx-0.5" aria-hidden="true">•</span>48
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A19E95]"
        >
          <a
            href="#clips"
            className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            Clips
          </a>
          <a
            href="#releases"
            className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            Releases
          </a>
          <a
            href="#reels"
            className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            Reels
          </a>
          <a
            href="#studio"
            className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            Studio
          </a>
          <a
            href="#dates"
            className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            Updates
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          {authLoading ? (
            <span className="text-xs text-[#A19E95] whitespace-nowrap px-4 py-2">
              Loading...
            </span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-white/15 bg-[#141417] hover:bg-[#1C1C21] text-xs font-medium text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Sign out ${user.displayName || 'account'}`}
            >
              <span className="max-w-[120px] truncate">
                {user.displayName || user.email?.split('@')[0] || 'Account'}
              </span>
              <LogOut className="w-3.5 h-3.5 text-[#A19E95]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
