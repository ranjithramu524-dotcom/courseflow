import React from 'react';

const ACCENTS = {
  violet: 'from-crimson-600 to-rose-700 shadow-crimson-600/30',
  navy: 'from-obsidian-800 to-crimson-900 shadow-obsidian-900/30',
  emerald: 'from-emerald-500 to-teal-600 shadow-emerald-500/25',
  sky: 'from-rose-500 to-crimson-700 shadow-rose-500/25',
  rose: 'from-red-600 to-crimson-800 shadow-red-600/25',
};

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'violet', badge }) {
  return (
    <div className="glass-card-hover relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-crimson-500/5 blur-xl" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-obsidian-900 dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${
              ACCENTS[accent] || ACCENTS.violet
            }`}
          >
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/5">
          {subtitle && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{subtitle}</span>
          )}
          {badge && (
            <span className="rounded-full bg-crimson-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-crimson-700 dark:text-crimson-300">
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
