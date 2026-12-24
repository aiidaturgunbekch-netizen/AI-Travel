import React, { useMemo, useState } from 'react';
import type { GeneratedItinerary } from '../types';
import { useI18n, type Language } from '../i18n';
import { PLACE_BY_ID } from '../data/places';
import { KEYS, usePersistentState } from '../store/persist';
import type { ThemeMode } from '../store/theme';

interface ProfileViewProps {
  trips: GeneratedItinerary[];
  bookmarks: string[];
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onClearData: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

const LANGS: { code: Language; label: string }[] = [
  { code: 'ru', label: 'Русский' },
  { code: 'ky', label: 'Кыргызча' },
  { code: 'en', label: 'English' },
];

const EMERGENCY = [
  { number: '112', key: 'profile.sos.112', icon: 'sos' },
  { number: '103', key: 'profile.sos.103', icon: 'medical_services' },
  { number: '102', key: 'profile.sos.102', icon: 'local_police' },
  { number: '101', key: 'profile.sos.101', icon: 'local_fire_department' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({ trips, bookmarks, themeMode, onThemeChange, onClearData, onShowToast }) => {
  const { t, language, setLanguage } = useI18n();
  const [profile, setProfile] = usePersistentState<{ name: string }>(KEYS.profile, { name: '' });
  const [draft, setDraft] = useState(profile.name);
  const [confirmClear, setConfirmClear] = useState(false);

  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join('') || '?';

  const stats = useMemo(() => {
    const visited = new Set<string>();
    let maxAlt = 0;
    let km = 0;
    for (const trip of trips) {
      for (const d of trip.days) {
        if (d.placeId) {
          visited.add(d.placeId);
          maxAlt = Math.max(maxAlt, PLACE_BY_ID[d.placeId]?.altitude ?? 0);
        }
      }
      km += parseInt(String(trip.totalDistance).replace(/\D/g, ''), 10) || 0;
    }
    return { trips: trips.length, places: visited.size, maxAlt, km, bookmarks: bookmarks.length };
  }, [trips, bookmarks]);

  const card = 'bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 flex flex-col gap-3';

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Local profile */}
      <section className={card} aria-labelledby="me-h">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#00696d] text-white text-[22px] font-extrabold flex items-center justify-center shrink-0" aria-hidden="true">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <h2 id="me-h" className="text-[18px] font-extrabold text-[#000308] truncate">
              {profile.name || t('profile.guest')}
            </h2>
            <span className="text-[12px] text-[#44474c]">{t('profile.localOnly')}</span>
          </div>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setProfile({ name: draft.trim().slice(0, 40) });
            onShowToast(t('profile.nameSaved'), 'check');
          }}
        >
          <label htmlFor="profile-name" className="sr-only">
            {t('profile.nameLabel')}
          </label>
          <input
            id="profile-name"
            value={draft}
            maxLength={40}
            autoComplete="nickname"
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('profile.namePlaceholder')}
            className="flex-1 h-11 px-3 rounded-xl border border-[#e4e2df] bg-[#fbf9f6] text-[14px] text-[#000308] min-w-0"
          />
          <button type="submit" className="h-11 px-4 rounded-xl bg-[#0e1e2e] text-white text-[13px] font-bold disabled:opacity-50" disabled={draft.trim() === profile.name}>
            {t('common.save')}
          </button>
        </form>
      </section>

      {/* Stats */}
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: t('profile.stat.trips'), value: stats.trips },
          { label: t('profile.stat.places'), value: stats.places },
          { label: t('profile.stat.maxAlt'), value: stats.maxAlt ? `${stats.maxAlt.toLocaleString(language)} ${t('common.m')}` : '—' },
          { label: t('profile.stat.km'), value: stats.km ? `${stats.km.toLocaleString(language)} ${t('common.km')}` : '—' },
        ].map((s) => (
          <div key={s.label} className="bg-white p-3 rounded-xl border border-[#e4e2df]/60 text-center">
            <dt className="text-[10px] uppercase font-bold text-[#5f6368]">{s.label}</dt>
            <dd className="text-[18px] font-extrabold text-[#000308] mt-0.5">{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Preferences */}
      <section className={card} aria-labelledby="prefs-h">
        <h2 id="prefs-h" className="uppercase tracking-wider text-[11px] font-bold text-[#5f6368]">
          {t('profile.preferences')}
        </h2>
        <div className="flex flex-col gap-1.5">
          <span id="lang-label" className="text-[13px] font-bold text-[#000308]">
            {t('profile.language')}
          </span>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-labelledby="lang-label">
            {LANGS.map((l) => (
              <button key={l.code} type="button" aria-pressed={language === l.code} onClick={() => setLanguage(l.code)} className={`seg ${language === l.code ? 'seg-on' : ''}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span id="theme-label" className="text-[13px] font-bold text-[#000308]">
            {t('profile.theme')}
          </span>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-labelledby="theme-label">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <button key={m} type="button" aria-pressed={themeMode === m} onClick={() => onThemeChange(m)} className={`seg ${themeMode === m ? 'seg-on' : ''}`}>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {m === 'light' ? 'light_mode' : m === 'dark' ? 'dark_mode' : 'contrast'}
                </span>
                {t(`profile.theme.${m}`)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section className={card} aria-labelledby="sos-h">
        <h2 id="sos-h" className="uppercase tracking-wider text-[11px] font-bold text-[#ba1a1a] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">emergency</span>
          {t('profile.sos.title')}
        </h2>
        <ul className="grid grid-cols-2 gap-2">
          {EMERGENCY.map((e) => (
            <li key={e.number}>
              <a href={`tel:${e.number}`} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#ffdad6]/50 hover:bg-[#ffdad6] text-[#410002]">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{e.icon}</span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[16px] font-extrabold">{e.number}</span>
                  <span className="text-[11px]">{t(e.key)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-2 text-[13px] text-[#44474c] leading-relaxed">
          {['altitude', 'permit', 'offline', 'weather'].map((k) => (
            <li key={k} className="flex gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#00696d] shrink-0" aria-hidden="true">check_circle</span>
              <span>{t(`profile.safety.${k}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Data */}
      <section className={card} aria-labelledby="data-h">
        <h2 id="data-h" className="uppercase tracking-wider text-[11px] font-bold text-[#5f6368]">
          {t('profile.data')}
        </h2>
        <p className="text-[13px] text-[#44474c]">{t('profile.dataDesc', { trips: stats.trips, places: stats.bookmarks })}</p>
        {confirmClear ? (
          <div className="flex gap-2">
            <button
              type="button"
              className="flex-1 h-11 rounded-xl bg-[#ba1a1a] text-white text-[13px] font-bold"
              onClick={() => {
                onClearData();
                setConfirmClear(false);
              }}
            >
              {t('profile.clearConfirm')}
            </button>
            <button type="button" className="flex-1 h-11 rounded-xl bg-[#efeeeb] text-[#1b1c1a] text-[13px] font-bold" onClick={() => setConfirmClear(false)}>
              {t('common.cancel')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!stats.trips && !stats.bookmarks}
            className="h-11 rounded-xl border border-[#ba1a1a]/40 text-[#ba1a1a] text-[13px] font-bold disabled:opacity-40"
            onClick={() => setConfirmClear(true)}
          >
            {t('profile.clear')}
          </button>
        )}
      </section>

      <p className="text-center text-[11px] text-[#5f6368] pb-2">{t('profile.footer')}</p>
    </div>
  );
};
