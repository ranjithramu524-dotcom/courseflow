import React from 'react';

export default function StatusBadge({ status = 'Active', onClick, disabled = false }) {
  const isActive = status === 'Active';
  const baseClass = `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
    isActive
      ? 'bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300'
      : 'bg-slate-500/12 text-slate-600 ring-1 ring-slate-500/25 dark:bg-slate-500/15 dark:text-slate-300'
  }`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title="Click to toggle status"
        className={`${baseClass} cursor-pointer hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
          }`}
        />
        {status}
      </button>
    );
  }

  return (
    <span className={baseClass}>
      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {status}
    </span>
  );
}
