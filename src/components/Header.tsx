import React from 'react';
import { useI18n } from '../i18n';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  onLogoClick?: () => void;
  onShare?: () => void;
  online: boolean;
}

const LOGO = `${import.meta.env.BASE_URL}logo.png`;

export const Header: React.FC<HeaderProps> = ({ title, showBack = false, onBack, onLogoClick, onShare, online }) => {
  const { t } = useI18n();
  return (
    <header className="sticky top-0 w-full z-40 bg-[#fbf9f6]/90 backdrop-blur-xl border-b border-[#e4e2df]/60">
      <div className="h-16 px-5 md:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={t('a11y.back')}
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#1b1c1a] hover:bg-[#eae8e5] transition-colors"
            >
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">arrow_back</span>
            </button>
          )}
          <button type="button" onClick={onLogoClick} aria-label={t('a11y.home')} className="shrink-0 lg:hidden rounded-md">
            <img alt="" className="logo-img h-7 w-auto max-w-[120px] object-contain" src={LOGO} />
          </button>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-bold text-[#00696d] uppercase tracking-wider leading-none truncate">{t('app.brand')}</span>
            <h1 className="text-[18px] font-bold text-[#000308] tracking-tight leading-tight truncate">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!online && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ffdf98]/60 text-[#5c4300] text-[11px] font-bold" role="status">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">cloud_off</span>
              {t('common.offline')}
            </span>
          )}
          {onShare && (
            <button
              type="button"
              onClick={onShare}
              aria-label={t('a11y.share')}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#44474c] hover:text-[#000308] hover:bg-[#eae8e5] transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">share</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
