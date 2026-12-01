import React from 'react';

export function LoadingSpinner({ label = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullHeight ? 'min-h-[55vh]' : 'py-12'
      }`}
    >
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-4 border-crimson-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-crimson-600 border-r-rose-500" />
        <div className="absolute inset-2.5 animate-pulse rounded-full bg-crimson-500/15" />
      </div>
      {label && <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>}
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-card p-5 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded-lg bg-slate-200 dark:bg-white/10" />
            <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-white/10" />
          </div>
          <div className="mt-4 h-8 w-20 rounded-lg bg-slate-200 dark:bg-white/10" />
          <div className="mt-3 h-3 w-36 rounded-lg bg-slate-100 dark:bg-white/5" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-3 p-6 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3 dark:border-white/5"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-white/10" />
            <div className="space-y-2">
              <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-3 w-24 rounded bg-slate-100 dark:bg-white/5" />
            </div>
          </div>
          <div className="hidden h-3.5 w-28 rounded bg-slate-200 dark:bg-white/10 md:block" />
          <div className="hidden h-3.5 w-24 rounded bg-slate-200 dark:bg-white/10 lg:block" />
          <div className="h-7 w-20 rounded-full bg-slate-200 dark:bg-white/10" />
        </div>
      ))}
    </div>
  );
}
