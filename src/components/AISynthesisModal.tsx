import React from 'react';
import { useI18n } from '../i18n';

interface AISynthesisModalProps {
  visible: boolean;
  progress: number;
  statusText: string;
}

export const AISynthesisModal: React.FC<AISynthesisModalProps> = ({
  visible,
  progress,
  statusText,
}) => {
  const { t } = useI18n();

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0e1e2e]/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-[#00696d]/20"></div>
        <div className="absolute inset-0 rounded-full border-4 border-[#94f2f7] border-t-transparent animate-spin"></div>
        <span
          className="material-symbols-outlined text-[36px] text-[#ffdf98] animate-pulse"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          auto_awesome
        </span>
      </div>

      <span className="text-[11px] font-bold text-[#94f2f7] uppercase tracking-widest mb-1.5">
        {t('modal.engine')}
      </span>
      <h3 className="text-[22px] font-extrabold text-white mb-2 tracking-tight">
        {t('modal.title')}
      </h3>
      <p className="text-[13px] text-[#e4e2df]/90 max-w-xs leading-relaxed mb-6 font-normal">
        {t('modal.desc')}
      </p>

      {/* Progress Bar */}
      <div className="w-64 h-2 bg-[#1b1c1a]/60 rounded-full overflow-hidden p-0.5 border border-[#74777d]/30">
        <div
          className="h-full bg-gradient-to-r from-[#94f2f7] to-[#00696d] rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <span className="text-xs text-[#b8c8dd] mt-2 font-medium">
        {statusText}
      </span>
    </div>
  );
};
