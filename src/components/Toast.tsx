import React from 'react';

interface ToastProps {
  message: string;
  icon?: string;
  visible: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, icon = 'check_circle', visible }) => {
  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-[999] pointer-events-none transition-all duration-300 max-w-[360px] w-[90%] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}
    >
      <div className="bg-[#0e1e2e] text-[#fbf9f6] px-4 py-3 rounded-2xl shadow-2xl border border-[#00696d]/40 flex items-center gap-3 backdrop-blur-md">
        <span className="material-symbols-outlined text-[#94f2f7] text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          {icon}
        </span>
        <span className="text-[13px] font-medium leading-snug">{message}</span>
      </div>
    </div>
  );
};
