import React, { useMemo, useState } from 'react';
import { PlannerFormState } from '../types';
import { formatCurrencyAmount, CurrencyCode, SUPPORTED_CURRENCIES } from '../utils/currencyUtils';
import { useI18n } from '../i18n';
import { PLACE_BY_ID } from '../data/places';
import { MONTH_NAMES, RATES, defaultTravelMonth } from '../engine/planner';

interface PlannerViewProps {
  initial: PlannerFormState;
  onGenerate: (formState: PlannerFormState) => void;
  onShowToast: (msg: string, icon?: string) => void;
  aiAvailable: boolean;
}

const ORIGINS = [
  { id: 'Bishkek', titleKey: 'origin.bishkek', subKey: 'origin.bishkek.sub', icon: 'flight_land' },
  { id: 'Osh', titleKey: 'origin.osh', subKey: 'origin.osh.sub', icon: 'temple_buddhist' },
  { id: 'Issyk-Kul', titleKey: 'origin.issykKul', subKey: 'origin.issykKul.sub', icon: 'water' },
  { id: 'Other', titleKey: 'origin.other', subKey: 'origin.other.sub', icon: 'pin_drop' },
];

/** Per-person per-day ranges in USD, matching the planner's cost model. */
const BUDGETS = [
  { id: 'Budget Nomad', titleKey: 'budget.nomad.title', descKey: 'budget.nomad.desc', icon: 'backpack', range: [30, 55] },
  { id: 'Comfort Alpine', titleKey: 'budget.comfort.title', descKey: 'budget.comfort.desc', icon: 'hotel', range: [80, 130] },
  { id: 'Signature Expedition', titleKey: 'budget.luxury.title', descKey: 'budget.luxury.desc', icon: 'diamond', range: [180, 0] },
  { id: 'Custom Budget', titleKey: 'budget.custom.title', descKey: 'budget.custom.desc', icon: 'tune', range: [0, 0] },
] as const;

const STYLES = [
  { id: 'Comfort', titleKey: 'style.comfort', descKey: 'style.comfort.desc', icon: 'spa' },
  { id: 'Nomadic Immersion', titleKey: 'style.nomadic', descKey: 'style.nomadic.desc', icon: 'cottage' },
  { id: 'High Adventure', titleKey: 'style.adventure', descKey: 'style.adventure.desc', icon: 'hiking' },
];

const INTERESTS = [
  { id: 'Mountains', icon: '🏔️', labelKey: 'interest.mountains' },
  { id: 'Lakes', icon: '🌊', labelKey: 'interest.lakes' },
  { id: 'Hiking', icon: '🥾', labelKey: 'interest.hiking' },
  { id: 'Adventure', icon: '🐎', labelKey: 'interest.adventure' },
  { id: 'Nomadic Culture', icon: '⛺', labelKey: 'interest.culture' },
  { id: 'Silk Road History', icon: '🏛️', labelKey: 'interest.history' },
  { id: 'Local Food', icon: '🥘', labelKey: 'interest.food' },
  { id: 'Photography', icon: '📸', labelKey: 'interest.photography' },
];

const TRANSPORTS = [
  { id: 'Car (4x4 Rental)', labelKey: 'trans.car', subKey: 'trans.car.sub', icon: 'directions_car' },
  { id: 'Private Driver', labelKey: 'trans.driver', subKey: 'trans.driver.sub', icon: 'local_taxi' },
  { id: 'Shared Marshrutka', labelKey: 'trans.transit', subKey: 'trans.transit.sub', icon: 'airport_shuttle' },
];

const DAY_PRESETS = [1, 3, 5, 7, 10, 14];

const Section: React.FC<{ n: number; title: string; sub?: string; children: React.ReactNode; id: string }> = ({ n, title, sub, children, id }) => (
  <section aria-labelledby={id} className="flex flex-col gap-3">
    <div>
      <h2 id={id} className="text-[17px] font-bold text-[#000308] flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-[#00696d] text-white text-[12px] font-extrabold flex items-center justify-center" aria-hidden="true">
          {n}
        </span>
        {title}
      </h2>
      {sub && <p className="text-[13px] text-[#44474c] mt-0.5 pl-8">{sub}</p>}
    </div>
    {children}
  </section>
);

const Stepper: React.FC<{ value: number; min: number; max: number; onChange: (n: number) => void; label: string; unit: string }> = ({
  value,
  min,
  max,
  onChange,
  label,
  unit,
}) => (
  <div className="flex items-center gap-3 bg-white rounded-xl border border-[#e4e2df] p-1.5 w-fit" role="group" aria-label={label}>
    <button type="button" className="stepper-btn" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`${label}: −1`}>
      <span className="material-symbols-outlined" aria-hidden="true">remove</span>
    </button>
    <output className="min-w-[72px] text-center text-[15px] font-bold text-[#000308]" aria-live="polite">
      {value} {unit}
    </output>
    <button type="button" className="stepper-btn" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`${label}: +1`}>
      <span className="material-symbols-outlined" aria-hidden="true">add</span>
    </button>
  </div>
);

export const PlannerView: React.FC<PlannerViewProps> = ({ initial, onGenerate, onShowToast, aiAvailable }) => {
  const { t, language } = useI18n();
  const [days, setDays] = useState(initial.daysCount || 5);
  const [month, setMonth] = useState(initial.travelMonth || defaultTravelMonth());
  const [origin, setOrigin] = useState(initial.startingLocation || 'Bishkek');
  const [budget, setBudget] = useState<string>(
    BUDGETS.find((b) => initial.budgetTier?.startsWith(b.id))?.id ?? (initial.isCustomBudget ? 'Custom Budget' : 'Comfort Alpine')
  );
  const [customAmount, setCustomAmount] = useState(initial.isCustomBudget && initial.budgetAmount ? String(initial.budgetAmount) : '');
  const [currency, setCurrency] = useState<CurrencyCode>((initial.currency as CurrencyCode) || 'USD');
  const [interests, setInterests] = useState<string[]>(initial.interests?.length ? initial.interests : ['Mountains', 'Lakes']);
  const [people, setPeople] = useState(initial.companionsCount || 2);
  const [transport, setTransport] = useState(initial.preferredTransportation || 'Car (4x4 Rental)');
  const [style, setStyle] = useState(initial.travelStyle || 'Comfort');
  const [mustInclude, setMustInclude] = useState<string[]>(initial.mustInclude || []);
  const [budgetError, setBudgetError] = useState('');

  const rate = RATES[currency] || 1;
  const dayWord = t('common.daysShort');

  const budgetTag = (range: readonly number[]) => {
    if (!range[0]) return t('budget.custom.anyAmount');
    const from = formatCurrencyAmount(Math.round((range[0] * rate) / 5) * 5, currency);
    if (!range[1]) return t('planner.budget.from', { amount: from });
    return t('planner.budget.range', { from, to: formatCurrencyAmount(Math.round((range[1] * rate) / 5) * 5, currency) });
  };

  const customPerPerson = useMemo(() => {
    const n = parseFloat(customAmount);
    return n > 0 ? Math.round(n / people / days) : 0;
  }, [customAmount, people, days]);

  const validateCustom = (value: string): string => {
    if (!value.trim()) return t('planner.customBudget.errEmpty');
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return t('planner.customBudget.errNumber');
    if (n < 10 * rate) return t('planner.customBudget.errMin', { currency });
    return '';
  };

  const toggleInterest = (id: string) => {
    if (interests.includes(id)) {
      if (interests.length === 1) {
        onShowToast(t('planner.err.oneInterest'), 'info');
        return;
      }
      setInterests(interests.filter((i) => i !== id));
    } else setInterests([...interests, id]);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const isCustom = budget === 'Custom Budget';
    if (isCustom) {
      const err = validateCustom(customAmount);
      setBudgetError(err);
      if (err) {
        onShowToast(err, 'warning');
        document.getElementById('custom-budget')?.focus();
        return;
      }
    }
    onGenerate({
      duration: `${days}`,
      daysCount: days,
      startingLocation: origin,
      budgetTier: budget,
      budgetAmount: isCustom ? Number(customAmount) : undefined,
      isCustomBudget: isCustom,
      currency,
      interests,
      travelCompanions: `${people}`,
      companionsCount: people,
      preferredTransportation: transport,
      travelStyle: style,
      travelMonth: month,
      mustInclude: mustInclude.length ? mustInclude : undefined,
    });
  };

  const optionClass = (active: boolean) =>
    `option-card ${active ? 'border-[#00696d] bg-[#00696d]/8 ring-1 ring-[#00696d]' : 'border-[#e4e2df] bg-white hover:border-[#00696d]/40'}`;

  return (
    <form onSubmit={submit} className="flex flex-col gap-7 pb-10" noValidate>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#00696d]">{t('planner.kicker')}</p>
        <h2 className="text-[26px] font-extrabold text-[#000308] tracking-tight leading-tight">{t('planner.title')}</h2>
        <p className="text-[14px] text-[#44474c] mt-1">{t('planner.subtitle')}</p>
      </div>

      {mustInclude.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#94f2f7]/30 border border-[#00696d]/20">
          <span className="text-[12px] font-bold text-[#004f52]">{t('planner.mustInclude')}</span>
          {mustInclude.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMustInclude(mustInclude.filter((x) => x !== id))}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[12px] font-semibold text-[#000308]"
              aria-label={t('planner.removePlace', { name: PLACE_BY_ID[id]?.name[language] ?? id })}
            >
              {PLACE_BY_ID[id]?.name[language] ?? id}
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
            </button>
          ))}
        </div>
      )}

      <Section n={1} id="pl-days" title={t('planner.days.title')} sub={t('planner.step1.sub')}>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pl-days">
          {DAY_PRESETS.map((d) => (
            <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={`chip ${days === d ? 'chip-on' : ''}`}>
              {d} {dayWord}
            </button>
          ))}
        </div>
        <Stepper value={days} min={1} max={21} onChange={setDays} label={t('planner.days.title')} unit={dayWord} />
      </Section>

      <Section n={2} id="pl-month" title={t('planner.month.title')} sub={t('planner.month.sub')}>
        <label className="sr-only" htmlFor="travel-month">
          {t('planner.month.title')}
        </label>
        <select
          id="travel-month"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="h-12 px-3 rounded-xl border border-[#e4e2df] bg-white text-[14px] font-semibold text-[#000308] w-full sm:w-64"
        >
          {MONTH_NAMES.map((_, i) => (
            <option key={i} value={i + 1}>
              {t(`month.${i + 1}`)}
            </option>
          ))}
        </select>
        {(month >= 11 || month <= 4) && (
          <p className="text-[12px] text-[#7c5e10] bg-[#fff9eb] border border-[#f0c05a] rounded-xl p-2.5 flex gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">ac_unit</span>
            {t('planner.month.winter')}
          </p>
        )}
      </Section>

      <Section n={3} id="pl-origin" title={t('planner.step2.title').replace(/^\d\.\s*/, '')} sub={t('planner.step2.sub')}>
        <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="pl-origin">
          {ORIGINS.map((o) => (
            <button key={o.id} type="button" aria-pressed={origin === o.id} onClick={() => setOrigin(o.id)} className={optionClass(origin === o.id)}>
              <span className="material-symbols-outlined text-[22px] text-[#00696d]" aria-hidden="true">{o.icon}</span>
              <span className="text-[14px] font-bold text-[#000308]">{t(o.titleKey)}</span>
              <span className="text-[12px] text-[#44474c]">{t(o.subKey)}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section n={4} id="pl-budget" title={t('planner.budget.title')} sub={t('planner.budget.sub')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-labelledby="pl-budget">
          {BUDGETS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={budget === b.id}
              onClick={() => {
                setBudget(b.id);
                setBudgetError('');
              }}
              className={optionClass(budget === b.id)}
            >
              <span className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-[22px] text-[#00696d]" aria-hidden="true">{b.icon}</span>
                <span className="text-[11px] font-bold text-[#00696d] bg-[#00696d]/10 px-2 py-0.5 rounded-full">{budgetTag(b.range)}</span>
              </span>
              <span className="text-[14px] font-bold text-[#000308]">{t(b.titleKey)}</span>
              <span className="text-[12px] text-[#44474c]">{t(b.descKey)}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          {budget === 'Custom Budget' && (
            <div className="flex flex-col gap-1 flex-1 min-w-[180px]">
              <label htmlFor="custom-budget" className="text-[12px] font-bold text-[#44474c]">
                {t('planner.customBudget.totalLabel', { people })}
              </label>
              <input
                id="custom-budget"
                inputMode="decimal"
                type="number"
                min={1}
                value={customAmount}
                placeholder={t('planner.customBudget.placeholder')}
                aria-invalid={!!budgetError}
                aria-describedby="custom-budget-hint"
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  if (budgetError) setBudgetError(validateCustom(e.target.value));
                }}
                onBlur={() => setBudgetError(validateCustom(customAmount))}
                className={`h-12 px-3 rounded-xl border bg-white text-[15px] font-semibold text-[#000308] ${budgetError ? 'border-[#ba1a1a]' : 'border-[#e4e2df]'}`}
              />
              <p id="custom-budget-hint" className={`text-[12px] ${budgetError ? 'text-[#ba1a1a] font-semibold' : 'text-[#44474c]'}`}>
                {budgetError ||
                  (customPerPerson > 0
                    ? t('planner.customBudget.hint', { amount: formatCurrencyAmount(customPerPerson, currency), days })
                    : t('planner.customBudget.help'))}
              </p>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <label htmlFor="currency" className="text-[12px] font-bold text-[#44474c]">
              {t('planner.customBudget.currency')}
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="h-12 px-3 rounded-xl border border-[#e4e2df] bg-white text-[14px] font-semibold text-[#000308]"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      <Section n={5} id="pl-people" title={t('planner.step4.title').replace(/^\d\.\s*/, '')} sub={t('planner.step4.sub')}>
        <Stepper value={people} min={1} max={12} onChange={setPeople} label={t('planner.step4.title').replace(/^\d\.\s*/, '')} unit={t('common.peopleShort')} />
      </Section>

      <Section n={6} id="pl-transport" title={t('planner.step5.title').replace(/^\d\.\s*/, '')} sub={t('planner.step5.sub')}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="group" aria-labelledby="pl-transport">
          {TRANSPORTS.map((tr) => (
            <button key={tr.id} type="button" aria-pressed={transport === tr.id} onClick={() => setTransport(tr.id)} className={optionClass(transport === tr.id)}>
              <span className="material-symbols-outlined text-[22px] text-[#00696d]" aria-hidden="true">{tr.icon}</span>
              <span className="text-[14px] font-bold text-[#000308]">{t(tr.labelKey)}</span>
              <span className="text-[12px] text-[#44474c]">{t(tr.subKey)}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section n={7} id="pl-style" title={t('planner.style.title')} sub={t('planner.step6.sub')}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="group" aria-labelledby="pl-style">
          {STYLES.map((s) => (
            <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => setStyle(s.id)} className={optionClass(style === s.id)}>
              <span className="material-symbols-outlined text-[22px] text-[#00696d]" aria-hidden="true">{s.icon}</span>
              <span className="text-[14px] font-bold text-[#000308]">{t(s.titleKey)}</span>
              <span className="text-[12px] text-[#44474c]">{t(s.descKey)}</span>
            </button>
          ))}
        </div>
        <p id="pl-interests" className="text-[13px] font-bold text-[#44474c] mt-2">
          {t('planner.interests.label')}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pl-interests">
          {INTERESTS.map((i) => (
            <button key={i.id} type="button" aria-pressed={interests.includes(i.id)} onClick={() => toggleInterest(i.id)} className={`chip ${interests.includes(i.id) ? 'chip-on' : ''}`}>
              <span aria-hidden="true">{i.icon}</span>
              {t(i.labelKey)}
            </button>
          ))}
        </div>
      </Section>

      <div className="sticky bottom-20 lg:bottom-4 z-30 flex flex-col gap-1.5 bg-[#fbf9f6]/95 backdrop-blur-md p-3 -mx-3 rounded-2xl">
        <button type="submit" className="btn-primary !h-[54px] !text-[15px]">
          <span className="material-symbols-outlined fill text-[20px]" aria-hidden="true">{aiAvailable ? 'auto_awesome' : 'route'}</span>
          <span>{t(aiAvailable ? 'planner.cta.generate' : 'planner.cta.offline')}</span>
        </button>
        <p className="text-[11px] text-center text-[#44474c]">{t(aiAvailable ? 'planner.cta.subAi' : 'planner.cta.subOffline')}</p>
      </div>
    </form>
  );
};
