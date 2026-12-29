import type { User } from 'firebase/auth';
import { LogIn, LogOut } from 'lucide-react';
import { ARTIST_SOCIAL_PROFILES, type ArtistSocialChannel } from '../data/showcaseData';
import {
  FacebookColorIcon,
  InstagramColorIcon,
  YouTubeColorIcon,
} from './SocialBrandIcons';

interface HeaderProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

function renderColorBrandIcon(platform: ArtistSocialChannel['platform']) {
  if (platform === 'instagram') {
    return <InstagramColorIcon className="w-4 h-4" />;
  }
  if (platform === 'youtube') {
    return <YouTubeColorIcon className="w-4 h-4" />;
  }
  return <FacebookColorIcon className="w-4 h-4" />;
}

export function Header({ user, authLoading, onSignIn, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-5">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0"
          aria-label="M48 Studio Home"
        >
          M<span className="text-[#DC141C] mx-0.5" aria-hidden="true">•</span>48
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#A19E95]"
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

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Color Social Links in Top Bar for MIRV48 & Lakamura */}
          <div
            data-testid="topbar-social-links"
            className="flex items-center gap-1.5 sm:gap-2.5"
          >
            {ARTIST_SOCIAL_PROFILES.map((profile, idx) => (
              <div
                key={profile.id}
                className={`flex items-center gap-1 sm:gap-1.5 ${
                  idx > 0 ? 'pl-1.5 sm:pl-2.5 border-l border-white/15' : ''
                }`}
              >
                <span className="hidden sm:inline text-[11px] font-medium text-[#C8C3B8] whitespace-nowrap mr-0.5">
                  {profile.shortName}
                </span>
                {profile.channels.map((channel) => (
                  <a
                    key={`${profile.id}-${channel.platform}`}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${profile.name} · ${channel.label} (${channel.handle})`}
                    aria-label={`${channel.label} de ${profile.name}`}
                    className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/[0.04] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 transition-colors shrink-0"
                  >
                    {renderColorBrandIcon(channel.platform)}
                  </a>
                ))}
              </div>
            ))}
          </div>

          {authLoading ? (
            <span className="hidden sm:inline text-xs text-[#A19E95] whitespace-nowrap px-2 py-2">
              Loading...
            </span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md border border-white/15 bg-[#141417] hover:bg-[#1C1C21] text-xs font-medium text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Sign out ${user.displayName || 'account'}`}
            >
              <span className="max-w-[90px] truncate">
                {user.displayName || user.email?.split('@')[0] || 'Account'}
              </span>
              <LogOut className="w-3.5 h-3.5 text-[#A19E95]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
