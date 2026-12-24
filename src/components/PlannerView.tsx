import React, { useState } from 'react';
import { PlannerFormState } from '../types';
import {
  formatCurrencyAmount,
  getCurrencySymbol,
  CurrencyCode,
  SUPPORTED_CURRENCIES,
} from '../utils/currencyUtils';
import { useI18n } from '../i18n';

interface PlannerViewProps {
  initialVibe?: string;
  onBack: () => void;
  onGenerate: (formState: PlannerFormState) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  initialVibe,
  onBack,
  onGenerate,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [selectedDays, setSelectedDays] = useState('4–7 days (5 Days)');
  const [daysCount, setDaysCount] = useState(5);
  const [selectedOrigin, setSelectedOrigin] = useState('Bishkek');
  const [selectedBudget, setSelectedBudget] = useState('Comfort Alpine');
  const [customBudgetInput, setCustomBudgetInput] = useState('');
  const [customBudgetValue, setCustomBudgetValue] = useState<number>(0);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('USD');
  const [budgetError, setBudgetError] = useState<string>('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Mountains',
    'Lakes',
    'Hiking',
    'Adventure',
  ]);
  const [selectedParty, setSelectedParty] = useState('Couple (2 Travelers)');
  const [companionsCount, setCompanionsCount] = useState(2);
  const [selectedTransport, setSelectedTransport] = useState('Car (4x4 Rental)');
  const [selectedTravelStyle, setSelectedTravelStyle] = useState('Comfort');

  const daysOptions = [
    { id: '1', labelKey: 'days.1.label', count: 1, subKey: 'days.1.sub' },
    { id: '2-3', labelKey: 'days.2-3.label', count: 3, subKey: 'days.2-3.sub' },
    { id: '4-7', labelKey: 'days.4-7.label', count: 5, subKey: 'days.4-7.sub', popular: true },
    { id: '8-14', labelKey: 'days.8-14.label', count: 9, subKey: 'days.8-14.sub' },
    { id: '14+', labelKey: 'days.14+.label', count: 14, subKey: 'days.14+.sub' },
  ];

  const origins = [
    { id: 'Bishkek', titleKey: 'origin.bishkek', subKey: 'origin.bishkek.sub', icon: 'flight_land' },
    { id: 'Osh', titleKey: 'origin.osh', subKey: 'origin.osh.sub', icon: 'temple_buddhist' },
    { id: 'Issyk-Kul', titleKey: 'origin.issykKul', subKey: 'origin.issykKul.sub', icon: 'water' },
    { id: 'Other', titleKey: 'origin.other', subKey: 'origin.other.sub', icon: 'pin_drop' },
  ];

  const budgets = [
    {
      id: 'Budget Nomad',
      titleKey: 'budget.nomad.title',
      tag: '$30–50 / day',
      descKey: 'budget.nomad.desc',
      icon: 'backpack',
      defaultAmount: 220,
    },
    {
      id: 'Comfort Alpine',
      titleKey: 'budget.comfort.title',
      tag: '$420 total ($84/day)',
      descKey: 'budget.comfort.desc',
      icon: 'hotel',
      defaultAmount: 420,
    },
    {
      id: 'Signature Expedition',
      titleKey: 'budget.luxury.title',
      tag: '$200+ / day',
      descKey: 'budget.luxury.desc',
      icon: 'diamond',
      defaultAmount: 950,
    },
    {
      id: 'Custom Budget',
      titleKey: 'budget.custom.title',
      tag: 'Any Amount',
      descKey: 'budget.custom.desc',
      icon: 'tune',
      defaultAmount: 0,
    },
  ];

  const travelStyles = [
    { id: 'Comfort', titleKey: 'style.comfort', descKey: 'style.comfort.desc' },
    { id: 'Nomadic Immersion', titleKey: 'style.nomadic', descKey: 'style.nomadic.desc' },
    { id: 'High Adventure', titleKey: 'style.adventure', descKey: 'style.adventure.desc' },
  ];

  const interestsList = [
    { id: 'Mountains', icon: '🏔️', labelKey: 'interest.mountains' },
    { id: 'Lakes', icon: '🌊', labelKey: 'interest.lakes' },
    { id: 'Hiking', icon: '🥾', labelKey: 'interest.hiking' },
    { id: 'Adventure', icon: '🧗', labelKey: 'interest.adventure' },
    { id: 'Nomadic Culture', icon: '⛺', labelKey: 'interest.culture' },
    { id: 'Silk Road History', icon: '🏛️', labelKey: 'interest.history' },
    { id: 'Local Food', icon: '🥘', labelKey: 'interest.food' },
    { id: 'Photography', icon: '📸', labelKey: 'interest.photography' },
  ];

  const parties = [
    { id: 'Solo', labelKey: 'party.solo', shortLabel: 'Solo (1)', count: 1, icon: 'person' },
    { id: 'Couple (2 Travelers)', labelKey: 'party.couple', shortLabel: 'Couple (2)', count: 2, icon: 'favorite' },
    { id: 'Friends', labelKey: 'party.friends', shortLabel: 'Friends (3)', count: 3, icon: 'groups' },
    { id: 'Family', labelKey: 'party.family', shortLabel: 'Family (4)', count: 4, icon: 'family_restroom' },
  ];

  const transports = [
    { id: 'Car (4x4 Rental)', labelKey: 'trans.car', subKey: 'trans.car.sub', icon: 'directions_car' },
    { id: 'Private Driver', labelKey: 'trans.driver', subKey: 'trans.driver.sub', icon: 'sports_motorsports' },
    { id: 'Shared Marshrutka', labelKey: 'trans.transit', subKey: 'trans.transit.sub', icon: 'airport_shuttle' },
  ];

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter((i) => i !== interest));
      } else {
        onShowToast('Please select at least one interest');
      }
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSelectBudget = (id: string) => {
    setSelectedBudget(id);
    if (id !== 'Custom Budget') {
      setBudgetError('');
    } else {
      const trimmed = customBudgetInput.trim();
      if (trimmed) {
        const num = parseFloat(trimmed);
        if (num > 0) {
          setBudgetError('');
          setCustomBudgetValue(num);
        }
      }
    }
  };

  const handleCustomBudgetChange = (val: string) => {
    // Reject negative numbers
    if (val.includes('-')) {
      setBudgetError('Negative values are not allowed');
      setCustomBudgetInput('');
      setCustomBudgetValue(0);
      return;
    }
    setCustomBudgetInput(val);
    const trimmed = val.trim();
    if (!trimmed) {
      setBudgetError('Please enter your budget amount');
      setCustomBudgetValue(0);
      return;
    }
    const num = parseFloat(trimmed);
    if (isNaN(num) || num <= 0) {
      setBudgetError('Budget must be a positive number greater than 0');
      setCustomBudgetValue(0);
      return;
    }
    setBudgetError('');
    setCustomBudgetValue(num);
  };

  const handleGenerateClick = () => {
    let resolvedBudgetAmount = 420;
    let resolvedCurrency = selectedCurrency;

    if (selectedBudget === 'Custom Budget') {
      const trimmed = customBudgetInput.trim();
      if (!trimmed) {
        setBudgetError('Please enter your budget amount');
        onShowToast('Please enter your custom budget amount', 'warning');
        return;
      }
      const num = parseFloat(trimmed);
      if (isNaN(num) || num <= 0) {
        setBudgetError('Budget must be a positive number greater than 0');
        onShowToast('Budget must be greater than 0', 'warning');
        return;
      }
      resolvedBudgetAmount = num;
    } else {
      const preset = budgets.find(
        (b) => b.id === selectedBudget || (b.id === 'Comfort Alpine' && selectedBudget.startsWith('Comfort Alpine'))
      );
      resolvedBudgetAmount = preset?.defaultAmount || 420;
      resolvedCurrency = 'USD';
    }

    onGenerate({
      duration: selectedDays,
      daysCount,
      startingLocation: selectedOrigin,
      budgetTier:
        selectedBudget === 'Custom Budget'
          ? `Custom Budget (${formatCurrencyAmount(resolvedBudgetAmount, resolvedCurrency)})`
          : selectedBudget,
      budgetAmount: resolvedBudgetAmount,
      currency: resolvedCurrency,
      isCustomBudget: selectedBudget === 'Custom Budget',
      interests: selectedInterests,
      travelCompanions: selectedParty,
      companionsCount,
      preferredTransportation: selectedTransport,
      travelStyle: selectedTravelStyle,
    });
  };

  return (
    <div className="flex flex-col w-full pb-10 space-y-6">
      {/* Sub Header */}
      <div className="flex items-center justify-between py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-[#efeeeb] flex items-center justify-center text-[#1b1c1a] hover:bg-[#eae8e5] transition-transform active:scale-95 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00696d]/10 text-[#00696d]">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            auto_awesome
          </span>
          <span className="text-[11px] uppercase tracking-wider font-bold">Smart Route Engine</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          aria-label="Close planner"
          className="w-11 h-11 rounded-full bg-[#efeeeb] flex items-center justify-center text-[#44474c] hover:text-[#000308] hover:bg-[#eae8e5] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      {/* Title & Progress Bar */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase text-[#00696d] tracking-widest font-bold">
            {t('planner.title')}
          </span>
          <span className="text-[12px] text-[#44474c] font-semibold">Step 4 of 5</span>
        </div>
        <h1 className="text-[22px] font-bold text-[#000308] tracking-tight">{t('planner.subtitle')}</h1>
        <p className="text-[13px] text-[#44474c] leading-relaxed">
          {t('home.hero.subtitle')}
        </p>

        {/* 5-step progress bar */}
        <div className="grid grid-cols-5 gap-1.5 mt-2">
          <div className="h-1.5 rounded-full bg-[#00696d]"></div>
          <div className="h-1.5 rounded-full bg-[#00696d]"></div>
          <div className="h-1.5 rounded-full bg-[#00696d]"></div>
          <div className="h-1.5 rounded-full bg-[#00696d]"></div>
          <div className="h-1.5 rounded-full bg-[#e4e2df]"></div>
        </div>
      </div>

      <div className="flex flex-col space-y-6">
        {/* Step 1: Duration */}
        <section className="flex flex-col gap-3 bg-white p-4 rounded-2xl shadow-sm border border-[#e4e2df]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0e1e2e] text-white text-[11px] font-bold flex items-center justify-center">
                1
              </span>
              <h2 className="text-[16px] font-bold text-[#000308]">{t('planner.step1.title')}</h2>
            </div>
            <span className="text-[12px] text-[#00696d] font-semibold">{t('planner.step1.sub')}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {daysOptions.map((opt) => {
              const label = t(opt.labelKey);
              const sub = t(opt.subKey);
              const isSelected = selectedDays === label || selectedDays === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedDays(label);
                    setDaysCount(opt.count);
                  }}
                  className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#000308] text-white shadow-md'
                      : 'bg-[#efeeeb] text-[#44474c] hover:bg-[#eae8e5]'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-[14px] font-semibold">{label}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-[15px] text-[#94f2f7]">
                        check_circle
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${
                      isSelected ? 'text-[#94f2f7]' : 'opacity-70'
                    }`}
                  >
                    {sub}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Starting Location */}
        <section className="flex flex-col gap-3 bg-white p-4 rounded-2xl shadow-sm border border-[#e4e2df]/60">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0e1e2e] text-white text-[11px] font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-[16px] font-bold text-[#000308]">{t('planner.step2.title')}</h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {origins.map((orig) => {
              const title = t(orig.titleKey);
              const sub = t(orig.subKey);
              const isSelected = selectedOrigin === orig.id;
              return (
                <div
                  key={orig.id}
                  onClick={() => setSelectedOrigin(orig.id)}
                  className={`p-3 rounded-xl flex flex-col justify-between h-24 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#000308] text-white shadow-md'
                      : 'bg-[#f5f3f0] text-[#1b1c1a] hover:bg-[#efeeeb]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-[14px] font-bold">{title}</span>
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        isSelected ? 'text-[#94f2f7]' : 'text-[#c4c6cc]'
                      }`}
                      style={isSelected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 text-[12px] truncate ${
                      isSelected ? 'text-[#e4e2df]' : 'text-[#44474c]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">{orig.icon}</span>
                    <span className="truncate">{sub}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Step 3: Budget Tier */}
        <section className="flex flex-col gap-3 bg-white p-4 rounded-2xl shadow-sm border border-[#e4e2df]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0e1e2e] text-white text-[11px] font-bold flex items-center justify-center">
                3
              </span>
              <h2 className="text-[16px] font-bold text-[#000308]">{t('planner.step3.title')}</h2>
            </div>
            {selectedBudget === 'Custom Budget' && customBudgetValue > 0 && (
              <span className="text-[12px] font-bold text-[#00696d]">
                {formatCurrencyAmount(customBudgetValue, selectedCurrency)}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {budgets.map((b) => {
              const title = t(b.titleKey);
              const desc = t(b.descKey);
              const isSelected =
                selectedBudget === b.id ||
                (b.id === 'Comfort Alpine' && selectedBudget.startsWith('Comfort Alpine'));
              return (
                <div key={b.id} className="flex flex-col">
                  <div
                    onClick={() => handleSelectBudget(b.id)}
                    className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#000308] text-white shadow-md'
                        : 'bg-[#f5f3f0] hover:bg-[#efeeeb]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#0e1e2e] text-[#94f2f7]'
                            : 'bg-[#eae8e5] text-[#44474c]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">{b.icon}</span>
                      </div>

                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-bold">{title}</span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-[#0e1e2e] text-[#94f2f7]'
                                : 'bg-[#e4e2df] text-[#44474c]'
                            }`}
                          >
                            {b.id === 'Custom Budget' && customBudgetValue > 0
                              ? formatCurrencyAmount(customBudgetValue, selectedCurrency)
                              : (b.id === 'Custom Budget' ? t('budget.custom.anyAmount') : b.tag)}
                          </span>
                        </div>
                        <span
                          className={`text-[12px] ${
                            isSelected ? 'text-[#e4e2df]' : 'text-[#44474c]'
                          }`}
                        >
                          {desc}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isSelected ? 'text-[#94f2f7]' : 'text-[#c4c6cc]'
                      }`}
                      style={isSelected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>

                  {/* Inline Custom Budget input & Currency Selection */}
                  {b.id === 'Custom Budget' && isSelected && (
                    <div className="mt-2.5 p-3.5 bg-[#fbf9f6] rounded-xl border border-[#00696d]/30 flex flex-col gap-3 shadow-inner">
                      {/* Currency selection */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[11px] uppercase font-bold text-[#74777d] tracking-wider">
                          {t('planner.customBudget.currency')}
                        </span>
                        <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#efeeeb] rounded-xl">
                          {SUPPORTED_CURRENCIES.map((curr) => {
                            const isCurrSelected = selectedCurrency === curr.code;
                            return (
                              <button
                                key={curr.code}
                                type="button"
                                onClick={() => {
                                  setSelectedCurrency(curr.code);
                                  if (customBudgetValue > 0) setBudgetError('');
                                }}
                                className={`py-1.5 px-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer text-center ${
                                  isCurrSelected
                                    ? 'bg-[#000308] text-white shadow-sm'
                                    : 'text-[#44474c] hover:text-[#000308] hover:bg-white/50'
                                }`}
                              >
                                {curr.code}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Custom Amount Input Field */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] uppercase font-bold text-[#74777d] tracking-wider">
                            {t('planner.customBudget.label')}
                          </label>
                          <span className="text-[11px] text-[#44474c] font-medium">
                            {t('planner.step3.sub')}
                          </span>
                        </div>

                        <div
                          className={`relative flex items-center bg-white rounded-xl px-3.5 py-2.5 border transition-all ${
                            budgetError
                              ? 'border-red-500 ring-2 ring-red-500/10'
                              : 'border-[#e4e2df] focus-within:border-[#00696d] focus-within:ring-2 focus-within:ring-[#00696d]/20 shadow-sm'
                          }`}
                        >
                          <span className="text-[20px] font-bold text-[#00696d] mr-2 shrink-0 select-none">
                            {getCurrencySymbol(selectedCurrency)}
                          </span>

                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={customBudgetInput}
                            onChange={(e) => handleCustomBudgetChange(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                                e.preventDefault();
                              }
                            }}
                            placeholder={t('planner.customBudget.placeholder')}
                            className="w-full bg-transparent text-[22px] font-extrabold text-[#000308] focus:outline-none placeholder:text-[#a0a3a8] placeholder:font-normal"
                          />

                          <span className="text-[12px] font-bold text-[#44474c] uppercase px-2 py-1 rounded bg-[#f5f3f0] shrink-0 border border-[#e4e2df]/60 ml-2">
                            {selectedCurrency}
                          </span>
                        </div>

                        {/* Validation message or live estimates */}
                        {budgetError ? (
                          <div className="flex items-center gap-1.5 text-red-600 text-[12px] font-semibold pt-0.5">
                            <span className="material-symbols-outlined text-[16px]">error</span>
                            <span>{budgetError}</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-[11px] text-[#44474c] px-0.5 pt-0.5">
                            <span>{t('trip.travelers', { count: companionsCount })} ({t('trip.duration', { days: daysCount })})</span>
                            {customBudgetValue > 0 && (
                              <span className="font-bold text-[#00696d]">
                                ~{formatCurrencyAmount(Math.round(customBudgetValue / companionsCount), selectedCurrency)} / {t('trip.perPerson')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Step 4: Interests */}
        <section className="flex flex-col gap-3 bg-white p-4 rounded-2xl shadow-sm border border-[#e4e2df]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0e1e2e] text-white text-[11px] font-bold flex items-center justify-center">
                4
              </span>
              <h2 className="text-[16px] font-bold text-[#000308]">{t('planner.interests.label')}</h2>
            </div>
            <span className="text-[12px] text-[#00696d] font-semibold">
              {selectedInterests.length}
            </span>
          </div>

          <p className="text-[12px] text-[#44474c]">
            {t('planner.step6.sub')}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {interestsList.map((item) => {
              const label = t(item.labelKey);
              const isSelected = selectedInterests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#000308] text-white shadow-sm'
                      : 'bg-[#efeeeb] text-[#1b1c1a] hover:bg-[#eae8e5]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{label}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 5: Travel Party & Transit Style */}
        <section className="flex flex-col gap-4 bg-white p-4 rounded-2xl shadow-sm border border-[#e4e2df]/60">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0e1e2e] text-white text-[11px] font-bold flex items-center justify-center">
              5
            </span>
            <h2 className="text-[16px] font-bold text-[#000308]">{t('planner.step4.title')}</h2>
          </div>

          {/* Party */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase text-[#44474c] tracking-wider">
              {t('planner.step4.sub')}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {parties.map((p) => {
                const label = t(p.labelKey);
                const isSelected = selectedParty === p.id || selectedParty.startsWith(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedParty(p.id);
                      setCompanionsCount(p.count);
                    }}
                    className={`py-2.5 rounded-xl text-[12px] flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#000308] text-white font-bold shadow-sm'
                        : 'bg-[#efeeeb] text-[#44474c] hover:bg-[#eae8e5]'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        isSelected ? 'text-[#94f2f7]' : ''
                      }`}
                      style={isSelected && p.id === 'Couple' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {p.icon}
                    </span>
                    <span className="truncate max-w-[68px] text-[11px] text-center">{p.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transport */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase text-[#44474c] tracking-wider">
              {t('planner.step5.title')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {transports.map((trans) => {
                const label = t(trans.labelKey);
                const isSelected = selectedTransport === trans.id;
                return (
                  <div
                    key={trans.id}
                    onClick={() => setSelectedTransport(trans.id)}
                    className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#000308] text-white shadow-sm'
                        : 'bg-[#f5f3f0] text-[#1b1c1a] hover:bg-[#efeeeb]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          isSelected ? 'text-[#94f2f7]' : 'text-[#44474c]'
                        }`}
                      >
                        {trans.icon}
                      </span>
                      <span className="text-[12px] font-bold truncate">{label}</span>
                    </div>

                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        isSelected ? 'text-[#94f2f7]' : 'text-[#c4c6cc]'
                      }`}
                      style={isSelected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Travel Style */}
          <div className="flex flex-col gap-2 pt-1 border-t border-[#e4e2df]/50">
            <span className="text-[11px] font-bold uppercase text-[#44474c] tracking-wider">
              {t('planner.step6.title')}
            </span>
            <div className="grid grid-cols-1 gap-2">
              {travelStyles.map((style) => {
                const title = t(style.titleKey);
                const desc = t(style.descKey);
                const isSelected = selectedTravelStyle === style.id;
                return (
                  <div
                    key={style.id}
                    onClick={() => setSelectedTravelStyle(style.id)}
                    className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#000308] text-white shadow-sm'
                        : 'bg-[#f5f3f0] text-[#1b1c1a] hover:bg-[#efeeeb]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold">{title}</span>
                      <span className={`text-[11px] ${isSelected ? 'text-[#e4e2df]' : 'text-[#74777d]'}`}>
                        {desc}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        isSelected ? 'text-[#94f2f7]' : 'text-[#c4c6cc]'
                      }`}
                      style={isSelected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Route Planning Engine Box */}
        <div className="relative overflow-hidden rounded-2xl bg-[#0e1e2e] text-white p-4 shadow-xl">
          <div className="flex items-start gap-3 relative z-10">
            <div className="relative w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-[#94f2f7] shrink-0">
              <span className="material-symbols-outlined text-[22px]">psychology</span>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#94f2f7] animate-ping"></span>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#94f2f7]"></span>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-bold text-white">{t('modal.title')}</span>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#94f2f7] animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#94f2f7] animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#94f2f7] animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>

              <p className="text-[13px] text-[#77869a] leading-relaxed">
                {t('modal.desc')}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[#77869a] text-[11px] font-bold uppercase tracking-wider relative z-10">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-[#94f2f7]">auto_awesome</span>
              <span>{t('modal.engine')}</span>
            </div>
            <span className="text-[#94f2f7] font-bold">
              {selectedBudget === 'Custom Budget'
                ? (customBudgetValue > 0
                    ? formatCurrencyAmount(customBudgetValue, selectedCurrency)
                    : t('budget.custom.title'))
                : t('budget.comfort.title')}
            </span>
          </div>
        </div>

        {/* Create My Itinerary CTA */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={handleGenerateClick}
            className="w-full h-14 rounded-xl bg-[#00696d] hover:bg-[#00696d]/90 active:scale-[0.99] text-white text-[16px] font-bold flex items-center justify-center gap-2 shadow-lg transition-all group cursor-pointer"
          >
            <span>{t('planner.cta.generate')}</span>
            <span
              className="material-symbols-outlined text-[20px] transition-transform group-hover:rotate-12 group-hover:scale-110"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
          </button>

          <div className="flex items-center justify-center gap-2 py-1 text-[#44474c] text-[12px]">
            <span className="material-symbols-outlined text-[16px] text-[#00696d]">verified</span>
            <span>{t('planner.cta.sub')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
