import React from 'react';

export default function BrandLogo({ collapsed = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-crimson-500 via-crimson-600 to-rose-800 shadow-lg shadow-crimson-600/35">
        <svg viewBox="0 0 32 32" className="h-6 w-6 text-white" fill="none">
          <path
            d="M16 5L4 11L16 17L28 11L16 5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 14.5V21.5C8 23.8 11.6 26 16 26C20.4 26 24 23.8 24 21.5V14.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="18" r="2" fill="currentColor" />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-lg font-extrabold tracking-tight text-white">
            CAMPUS<span className="text-crimson-400">FLOW</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Student Suite
          </span>
        </div>
      )}
    </div>
  );
}
