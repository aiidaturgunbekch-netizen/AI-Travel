import React from 'react';
import { useI18n } from '../i18n';

interface AISynthesisModalProps {
  visible: boolean;
  progress: number;
  statusText: string;
  offline?: boolean;
}

export const AISynthesisModal: React.FC<AISynthesisModalProps> = ({ visible, progress, statusText, offline }) => {
  const { t } = useI18n();
  if (!visible) return null;
  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0e1e2e]/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gen-title"
    >
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border-4 border-[#00696d]/20" />
        <div className="absolute inset-0 rounded-full border-4 border-[#94f2f7] border-t-transparent animate-spin motion-reduce:animate-none" />
        <span className="material-symbols-outlined fill text-[36px] text-[#ffdf98]">{offline ? 'route' : 'auto_awesome'}</span>
      </div>
      <h2 id="gen-title" className="text-[22px] font-extrabold text-white mb-2 tracking-tight">
        {t(offline ? 'modal.offline.title' : 'modal.title')}
      </h2>
      <p className="text-[13px] text-[#e4e2df]/90 max-w-xs leading-relaxed mb-6">{t(offline ? 'modal.offline.desc' : 'modal.desc')}</p>
      <div
        className="w-64 h-2 bg-[#1b1c1a]/60 rounded-full overflow-hidden p-0.5 border border-[#74777d]/30"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label={statusText}
      >
        <div className="h-full bg-gradient-to-r from-[#94f2f7] to-[#00696d] rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs text-[#b8c8dd] mt-2 font-medium" aria-live="polite">
        {statusText}
      </p>
    </div>
  );
};
