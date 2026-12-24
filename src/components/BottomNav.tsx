import React from 'react';
import { TabType } from '../types';
import { useI18n } from '../i18n';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const NAV_TABS: { key: TabType; labelKey: string; icon: string }[] = [
  { key: 'home', labelKey: 'nav.home', icon: 'home' },
  { key: 'explore', labelKey: 'nav.explore', icon: 'map' },
  { key: 'my-trip', labelKey: 'nav.myTrip', icon: 'route' },
  { key: 'saved', labelKey: 'nav.saved', icon: 'bookmark' },
  { key: 'profile', labelKey: 'nav.profile', icon: 'settings' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t('a11y.mainNav')}
      className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[760px] z-40 pb-[env(safe-area-inset-bottom)] bg-[#fbf9f6]/95 backdrop-blur-xl border-t border-[#e4e2df]/60"
    >
      <ul className="flex items-center justify-around h-16 px-1">
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <li key={tab.key}>
              <button
                type="button"
                onClick={() => onTabChange(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-w-[60px] h-12 rounded-xl transition-colors ${
                  isActive ? 'text-[#00696d] font-bold' : 'text-[#44474c] hover:text-[#1b1c1a]'
                }`}
              >
                <span className={`material-symbols-outlined text-[24px] ${isActive ? 'fill' : ''}`} aria-hidden="true">
                  {tab.icon}
                </span>
                <span className="text-[11px] mt-0.5 tracking-tight font-medium truncate max-w-[72px]">{t(tab.labelKey)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
