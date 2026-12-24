import React, { useState } from 'react';
import { ASSETS } from '../data/mockData';
import { useI18n, DisplayLanguageCode } from '../i18n';

interface ProfileViewProps {
  onShowToast: (msg: string, icon?: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onShowToast }) => {
  const { displayCode, setLanguage, t } = useI18n();
  const [altitudeGuideEnabled, setAltitudeGuideEnabled] = useState(true);
  const [advisoryAlertsEnabled, setAdvisoryAlertsEnabled] = useState(true);

  return (
    <div className="flex flex-col w-full space-y-4 pb-28">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#e4e2df]/60 flex items-center gap-4">
        <img
          alt="Elena Profile"
          className="w-16 h-16 rounded-full object-cover shadow-md ring-2 ring-[#00696d]/40"
          src={ASSETS.avatar}
        />
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h2 className="text-[18px] font-extrabold text-[#000308]">Elena Rostova</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#94f2f7] text-[#004f52] text-[10px] font-bold">
              {t('profile.explorerBadge')}
            </span>
          </div>
          <span className="text-[12px] text-[#44474c]">{t('profile.member')}</span>
          <span className="text-[11px] text-[#00696d] font-semibold mt-0.5">
            aiida.turgunbek.ch@gmail.com
          </span>
        </div>
      </div>

      {/* Explorer Stats Grid */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white p-3 rounded-xl shadow-xs border border-[#e4e2df]/60 text-center">
          <span className="text-[10px] uppercase font-bold text-[#74777d]">{t('profile.stat.expeditions')}</span>
          <p className="text-[18px] font-extrabold text-[#000308] mt-0.5">5</p>
          <span className="text-[10px] text-[#00696d]">{t('profile.stat.curated')}</span>
        </div>

        <div className="bg-white p-3 rounded-xl shadow-xs border border-[#e4e2df]/60 text-center">
          <span className="text-[10px] uppercase font-bold text-[#74777d]">{t('profile.stat.maxAlt')}</span>
          <p className="text-[18px] font-extrabold text-[#000308] mt-0.5">3,560m</p>
          <span className="text-[10px] text-[#00696d]">{t('profile.stat.pass')}</span>
        </div>

        <div className="bg-white p-3 rounded-xl shadow-xs border border-[#e4e2df]/60 text-center">
          <span className="text-[10px] uppercase font-bold text-[#74777d]">{t('profile.stat.trailLog')}</span>
          <p className="text-[18px] font-extrabold text-[#000308] mt-0.5">540 km</p>
          <span className="text-[10px] text-[#00696d]">{t('profile.stat.traversed')}</span>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 flex flex-col space-y-3">
        <h3 className="uppercase tracking-wider text-[11px] font-bold text-[#74777d]">
          {t('profile.preferences')}
        </h3>

        {/* Altitude Guidance Toggle */}
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#00696d]">elevation</span>
            <div>
              <span className="text-[14px] font-bold text-[#1b1c1a]">{t('profile.altitudeGuide')}</span>
              <p className="text-[11px] text-[#74777d]">{t('profile.altitudeDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setAltitudeGuideEnabled(!altitudeGuideEnabled);
              onShowToast(!altitudeGuideEnabled ? t('toast.altitudeOn') : t('toast.altitudeOff'));
            }}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              altitudeGuideEnabled ? 'bg-[#00696d]' : 'bg-[#c4c6cc]'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${
                altitudeGuideEnabled ? 'left-6.5' : 'left-0.5'
              }`}
            ></span>
          </button>
        </div>

        {/* Seasonal Advisory Alerts */}
        <div className="flex items-center justify-between py-1 border-t border-[#e4e2df]/40 pt-2">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#00696d]">event_note</span>
            <div>
              <span className="text-[14px] font-bold text-[#1b1c1a]">{t('profile.advisories')}</span>
              <p className="text-[11px] text-[#74777d]">{t('profile.advisoriesDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setAdvisoryAlertsEnabled(!advisoryAlertsEnabled);
              onShowToast(!advisoryAlertsEnabled ? t('toast.advisoryOn') : t('toast.advisoryOff'));
            }}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              advisoryAlertsEnabled ? 'bg-[#00696d]' : 'bg-[#c4c6cc]'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${
                advisoryAlertsEnabled ? 'left-6.5' : 'left-0.5'
              }`}
            ></span>
          </button>
        </div>

        {/* Language selector */}
        <div className="flex items-center justify-between py-1 border-t border-[#e4e2df]/40 pt-2">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#00696d]">translate</span>
            <div>
              <span className="text-[14px] font-bold text-[#1b1c1a]">{t('profile.language')}</span>
              <p className="text-[11px] text-[#74777d]">{t('profile.languageDesc')}</p>
            </div>
          </div>
          <div className="flex gap-1 bg-[#efeeeb] p-1 rounded-xl">
            {(['EN', 'RU', 'KG'] as const).map((lang: DisplayLanguageCode) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setLanguage(lang);
                  onShowToast(t('toast.langSwitched', { lang }));
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  displayCode === lang ? 'bg-[#00696d] text-white shadow-xs' : 'text-[#44474c]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Support & Permits Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 flex flex-col space-y-2">
        <h3 className="text-[11px] uppercase font-bold text-[#74777d]">{t('profile.resources')}</h3>

        <button
          type="button"
          onClick={() => onShowToast(t('profile.permitToast'), 'verified')}
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#f5f3f0] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#00696d]">badge</span>
            <span className="text-[13px] font-bold text-[#000308]">{t('profile.permit')}</span>
          </div>
          <span className="material-symbols-outlined text-[16px] text-[#74777d]">chevron_right</span>
        </button>

        <button
          type="button"
          onClick={() => onShowToast(t('profile.emergencyToast'), 'call')}
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#f5f3f0] transition-colors cursor-pointer text-left border-t border-[#e4e2df]/40"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#ba1a1a]">emergency</span>
            <span className="text-[13px] font-bold text-[#ba1a1a]">{t('profile.emergency')}</span>
          </div>
          <span className="material-symbols-outlined text-[16px] text-[#74777d]">chevron_right</span>
        </button>
      </div>
    </div>
  );
};
