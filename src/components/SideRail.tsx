import React from 'react';
import { TabType } from '../types';
import { useI18n, type Language } from '../i18n';
import { NAV_TABS } from './BottomNav';
import type { ThemeMode } from '../store/theme';

interface SideRailProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onPlan: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  online: boolean;
}

const LOGO = `${import.meta.env.BASE_URL}logo.png`;
const LANGS: { code: Language; label: string }[] = [
  { code: 'ru', label: 'RU' },
  { code: 'ky', label: 'KG' },
  { code: 'en', label: 'EN' },
];

/** Desktop navigation column (hidden on phones and tablets). */
export const SideRail: React.FC<SideRailProps> = ({ activeTab, onTabChange, onPlan, themeMode, onThemeChange, online }) => {
  const { t, language, setLanguage } = useI18n();
  return (
    <aside className="rail hidden lg:flex sticky top-0 h-screen w-[300px] xl:w-[340px] shrink-0 flex-col justify-between bg-[#0e1e2e] text-white p-7">
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <img src={LOGO} alt="" className="h-9 w-auto rounded-md bg-[#fff]/90 p-1" />
          <div>
            <p className="text-[15px] font-extrabold leading-tight">{t('app.brand')}</p>
            <p className="text-[12px] text-[#b8c8dd] leading-snug">{t('app.slogan')}</p>
          </div>
        </div>

        <button type="button" onClick={onPlan} className="btn-primary !h-12">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">auto_awesome</span>
          <span>{t('home.hero.planButton')}</span>
        </button>

        <nav aria-label={t('a11y.mainNav')}>
          <ul className="flex flex-col gap-1">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <li key={tab.key}>
                  <button
                    type="button"
                    onClick={() => onTabChange(tab.key)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-xl text-[14px] font-semibold transition-colors ${
                      active ? 'bg-[#fff]/12 text-[#94f2f7]' : 'text-[#dfe6ee] hover:bg-[#fff]/8'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[22px] ${active ? 'fill' : ''}`} aria-hidden="true">
                      {tab.icon}
                    </span>
                    {t(tab.labelKey)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-4 text-[13px]">
        <div role="group" aria-label={t('profile.language')} className="flex gap-1 p-1 rounded-xl bg-[#fff]/8">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={language === l.code}
              onClick={() => setLanguage(l.code)}
              className={`flex-1 h-9 rounded-lg font-bold ${language === l.code ? 'bg-[#fff] text-[#0e1e2e]' : 'text-[#dfe6ee] hover:bg-[#fff]/10'}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t('profile.theme')} className="flex gap-1 p-1 rounded-xl bg-[#fff]/8">
          {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={themeMode === m}
              onClick={() => onThemeChange(m)}
              className={`flex-1 h-9 rounded-lg font-semibold flex items-center justify-center gap-1 ${
                themeMode === m ? 'bg-[#fff] text-[#0e1e2e]' : 'text-[#dfe6ee] hover:bg-[#fff]/10'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {m === 'light' ? 'light_mode' : m === 'dark' ? 'dark_mode' : 'contrast'}
              </span>
              <span className="sr-only">{t(`profile.theme.${m}`)}</span>
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 text-[#b8c8dd]">
          <span className={`w-2 h-2 rounded-full ${online ? 'bg-[#94f2f7]' : 'bg-[#ffdf98]'}`} aria-hidden="true" />
          {online ? t('common.onlineNote') : t('common.offlineNote')}
        </p>
      </div>
    </aside>
  );
};
