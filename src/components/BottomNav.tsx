import React from 'react';
import { TabType } from '../types';
import { useI18n } from '../i18n';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useI18n();

  const tabs: { key: TabType; labelKey: string; icon: string }[] = [
    { key: 'home', labelKey: 'nav.home', icon: 'explore' },
    { key: 'explore', labelKey: 'nav.explore', icon: 'terrain' },
    { key: 'my-trip', labelKey: 'nav.myTrip', icon: 'route' },
    { key: 'saved', labelKey: 'nav.saved', icon: 'bookmark' },
    { key: 'profile', labelKey: 'nav.profile', icon: 'account_circle' },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 pb-[env(safe-area-inset-bottom,12px)] bg-[#fbf9f6]/90 backdrop-blur-xl border-t border-[#e4e2df]/60 shadow-[0_-2px_12px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-around h-16 px-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={`flex flex-col items-center justify-center w-14 h-12 transition-all cursor-pointer ${
                isActive ? 'text-[#00696d] font-bold' : 'text-[#44474c] hover:text-[#1b1c1a]'
              }`}
            >
              <span
                className="material-symbols-outlined text-[24px]"
                style={isActive && tab.key === 'saved' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {tab.icon}
              </span>
              <span className="text-[11px] mt-0.5 tracking-tight font-medium truncate max-w-[56px] text-center">
                {t(tab.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
