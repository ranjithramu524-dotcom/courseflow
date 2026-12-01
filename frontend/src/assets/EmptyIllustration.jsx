import React from 'react';

export default function EmptyIllustration({ title = 'No Student Records Found', subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute -inset-4 rounded-full bg-crimson-500/10 blur-2xl" />
        <svg
          viewBox="0 0 220 170"
          className="relative h-40 w-52 text-slate-300 dark:text-slate-700"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="28"
            y="24"
            width="164"
            height="116"
            rx="18"
            className="fill-white stroke-slate-200 dark:fill-obsidian-800 dark:stroke-white/10"
            strokeWidth="2"
          />
          <rect
            x="48"
            y="44"
            width="52"
            height="52"
            rx="12"
            className="fill-crimson-500/15 stroke-crimson-500/40"
            strokeWidth="1.5"
          />
          <circle cx="74" cy="64" r="10" className="fill-crimson-500/40" />
          <path
            d="M58 88C58 80.5 65 76 74 76C83 76 90 80.5 90 88"
            className="fill-crimson-500/35"
          />
          <rect x="114" y="48" width="58" height="10" rx="5" className="fill-slate-200 dark:fill-white/15" />
          <rect x="114" y="66" width="42" height="8" rx="4" className="fill-slate-100 dark:fill-white/10" />
          <rect x="114" y="82" width="50" height="8" rx="4" className="fill-slate-100 dark:fill-white/10" />
          <rect x="48" y="110" width="124" height="12" rx="6" className="fill-slate-100 dark:fill-white/10" />
          <circle cx="182" cy="30" r="14" className="fill-crimson-600" />
          <path
            d="M182 24V36M176 30H188"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-obsidian-900 dark:text-white">{title}</h3>
      {subtitle && (
        <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
