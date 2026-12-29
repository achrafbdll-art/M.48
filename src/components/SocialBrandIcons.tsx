import { useId } from 'react';

interface SocialIconProps {
  className?: string;
}

export function InstagramColorIcon({ className = 'w-4 h-4' }: SocialIconProps) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FD5949" />
          <stop offset="35%" stopColor="#D6249F" />
          <stop offset="75%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#285AEB" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6" fill={`url(#${gradId})`} />
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.4" stroke="#FFFFFF" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.7" stroke="#FFFFFF" strokeWidth="1.7" />
      <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
    </svg>
  );
}

export function YouTubeColorIcon({ className = 'w-4 h-4' }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
      <path d="M10 8.8L15.8 12L10 15.2V8.8Z" fill="#FFFFFF" />
    </svg>
  );
}

export function FacebookColorIcon({ className = 'w-4 h-4' }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="12" cy="12" r="10.2" fill="#1877F2" />
      <path
        d="M13.5 22v-7.7h2.55l.38-2.96H13.5V9.45c0-.86.24-1.44 1.47-1.44h1.57V5.36c-.27-.04-1.2-.12-2.29-.12-2.26 0-3.81 1.38-3.81 3.92v2.18H7.88v2.96h2.56V22h3.06z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
