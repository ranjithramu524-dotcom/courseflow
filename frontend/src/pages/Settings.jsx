import React, { useEffect, useState } from 'react';
import { CheckCircle2, Moon, RotateCcw, Save, Server, Sliders, Sun, XCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings, resetSettings } = useSettings();
  const toast = useToast();

  const [form, setForm] = useState(settings);
  const [apiStatus, setApiStatus] = useState({ checking: true, online: false, message: '' });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const { data } = await api.get('/health');
        setApiStatus({
          checking: false,
          online: Boolean(data?.success),
          message: `Connected (${data?.service || 'API'})`,
        });
      } catch (err) {
        setApiStatus({
          checking: false,
          online: false,
          message: err.message || 'Backend unreachable',
        });
      }
    };
    checkHealth();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    toast.success('Workspace preferences saved successfully.');
  };

  const handleReset = () => {
    resetSettings();
    toast.info('Settings restored to default values.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Backend Connection Status */}
      <div className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson-500/15 text-crimson-600 dark:text-crimson-400">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Backend &amp; MongoDB API Status
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Endpoint: <span className="font-mono">{import.meta.env.VITE_API_URL || '/api'}</span>
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              apiStatus.checking
                ? 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                : apiStatus.online
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {apiStatus.checking ? (
              'Checking API...'
            ) : apiStatus.online ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                {apiStatus.message}
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" />
                {apiStatus.message}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="glass-card p-6">
        <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Theme &amp; Appearance</h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Choose between crisp light mode or deep crimson obsidian dark mode
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
              theme === 'light'
                ? 'border-crimson-600 bg-crimson-500/10 ring-2 ring-crimson-500/20'
                : 'border-slate-200 hover:border-crimson-400 dark:border-white/10'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-obsidian-900 dark:text-white">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Clean white &amp; warm rose</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
              theme === 'dark'
                ? 'border-crimson-500 bg-crimson-500/15 ring-2 ring-crimson-500/25'
                : 'border-slate-200 hover:border-crimson-400 dark:border-white/10'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-obsidian-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Obsidian garnet &amp; crimson red</p>
            </div>
          </button>
        </div>
      </div>

      {/* Institutional & Directory Preferences */}
      <form onSubmit={handleSave} className="glass-card p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
          <Sliders className="h-4.5 w-4.5 text-crimson-500" />
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Institution &amp; Directory Preferences
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Institution Name (Shown on PDF Exports)
            </label>
            <input
              type="text"
              value={form.institutionName}
              onChange={(e) => setForm((p) => ({ ...p, institutionName: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Academic Session
            </label>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm((p) => ({ ...p, academicYear: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Default Table Rows Per Page
            </label>
            <select
              value={form.defaultPageSize}
              onChange={(e) => setForm((p) => ({ ...p, defaultPageSize: Number(e.target.value) }))}
              className="input-field"
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} students per page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 dark:border-white/10">
            <div>
              <p className="text-sm font-semibold text-obsidian-900 dark:text-white">Compact Table Rows</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fit more student records vertically
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.compactTable}
              onChange={(e) => setForm((p) => ({ ...p, compactTable: e.target.checked }))}
              className="h-5 w-5 accent-crimson-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button type="button" onClick={handleReset} className="btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </button>
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
