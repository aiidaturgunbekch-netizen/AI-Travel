import React from 'react';
import { ASSETS } from '../data/mockData';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  onLogoClick?: () => void;
  showShare?: boolean;
  onShare?: () => void;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle = 'AI Travel Kyrgyzstan',
  showBack = false,
  onBack,
  onLogoClick,
  showShare = false,
  onShare,
  onNotificationClick,
  onProfileClick,
}) => {
  return (
    <header className="sticky top-0 w-full z-40 bg-[#fbf9f6]/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-[#e4e2df]/60">
      <div className="h-16 px-5 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#1b1c1a] hover:bg-[#eae8e5] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
          )}

          <img
            alt="AI Travel Kyrgyzstan Logo"
            className="h-7 sm:h-8 w-auto max-w-[130px] sm:max-w-[160px] object-contain shrink-0 cursor-pointer transition-opacity hover:opacity-95"
            src={ASSETS.logo}
            referrerPolicy="no-referrer"
            onClick={onLogoClick || onBack}
          />

          <div className="flex flex-col min-w-0">
            {subtitle && (
              <span className="text-[11px] font-bold text-[#00696d] uppercase tracking-wider leading-none truncate">
                {subtitle}
              </span>
            )}
            <span className="text-[18px] font-bold text-[#000308] tracking-tight leading-tight truncate">
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {showShare && (
            <button
              type="button"
              onClick={onShare}
              aria-label="Share"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#44474c] hover:text-[#000308] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">share</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNotificationClick}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#44474c] hover:text-[#000308] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#00696d] ring-2 ring-[#fbf9f6]"></span>
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Profile"
            className="relative w-9 h-9 flex items-center justify-center rounded-full hover:opacity-90 transition-opacity cursor-pointer ml-1"
          >
            <img
              alt="Elena Profile"
              className="w-8 h-8 rounded-full object-cover shadow-[0_1px_4px_rgba(0,0,0,0.1)] ring-1 ring-[#00696d]/40"
              src={ASSETS.avatar}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
