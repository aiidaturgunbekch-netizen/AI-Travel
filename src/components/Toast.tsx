import React from 'react';

interface ToastProps {
  message: string;
  icon?: string;
  visible: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, icon = 'check_circle', visible }) => (
  <div
    role="status"
    aria-live="polite"
    className={`fixed top-5 left-1/2 -translate-x-1/2 z-[999] pointer-events-none transition-all duration-300 max-w-[380px] w-[90%] ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
    }`}
  >
    {message && (
      <div className="bg-[#0e1e2e] text-[#fbf9f6] px-4 py-3 rounded-2xl shadow-2xl border border-[#00696d]/40 flex items-center gap-3">
        <span className="material-symbols-outlined fill text-[#94f2f7] text-[20px]" aria-hidden="true">
          {icon}
        </span>
        <span className="text-[13px] font-medium leading-snug">{message}</span>
      </div>
    )}
  </div>
);
