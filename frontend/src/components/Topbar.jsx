import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, Search, UserPlus, ArrowRight, Loader2, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { studentService } from '../services/studentService';
import { reminderService } from '../services/reminderService';
import Avatar from './Avatar';

export default function Topbar({ onOpenMobileMenu, pageTitle, pageSubtitle }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeReminderCount, setActiveReminderCount] = useState(0);
  const debouncedQuery = useDebounce(query, 280);
  const wrapperRef = useRef(null);

  useEffect(() => {
    reminderService
      .getAll({ status: 'Active' })
      .then((res) => setActiveReminderCount(res?.summary?.totalActive || 0))
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const runSearch = async () => {
      const trimmed = debouncedQuery.trim();
      if (trimmed.length < 2) {
        setResults([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const res = await studentService.searchStudents({ q: trimmed, limit: 6 });
        setResults(res.data || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    };
    runSearch();
  }, [debouncedQuery]);

  const handleSelectStudent = (student) => {
    setDropdownOpen(false);
    setQuery('');
    navigate(`/students/${student._id}`);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-obsidian-950/75">
      <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-obsidian-900 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-obsidian-800 dark:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-obsidian-900 dark:text-white sm:text-xl">
              {pageTitle}
            </h1>
            {pageSubtitle && (
              <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                {pageSubtitle}
              </p>
            )}
          </div>
        </div>

        {/* Center/Right: Smart Search + Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Smart Student Search */}
          <div ref={wrapperRef} className="relative hidden md:block md:w-72 lg:w-80">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Smart search by name, ID, email..."
                className="w-full rounded-xl border border-slate-200/90 bg-slate-50/90 py-2 pl-10 pr-9 text-sm text-obsidian-900 placeholder:text-slate-400 transition focus:border-crimson-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-crimson-500/15 dark:border-white/10 dark:bg-obsidian-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-obsidian-900"
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-crimson-500" />
              )}
            </div>

            {dropdownOpen && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-obsidian-900/95">
                {searching ? (
                  <div className="p-4 text-center text-xs text-slate-500">Searching records...</div>
                ) : results.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching students for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/5">
                    {results.map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => handleSelectStudent(s)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-crimson-500/10"
                      >
                        <Avatar name={s.fullName} src={s.profilePhoto} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-obsidian-900 dark:text-white">
                            {s.fullName}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {s.studentId} • {s.registerNumber} • {s.department}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Smart Reminders Bell */}
          <button
            type="button"
            onClick={() => navigate('/reminders')}
            title="Smart Reminders"
            aria-label="Smart Reminders"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-obsidian-900 shadow-sm transition hover:border-crimson-500/40 hover:text-crimson-600 dark:border-white/10 dark:bg-obsidian-800/80 dark:text-slate-200 dark:hover:bg-obsidian-800"
          >
            <Bell className="h-4.5 w-4.5" />
            {activeReminderCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-crimson-600 px-1 text-[10px] font-bold text-white shadow">
                {activeReminderCount > 99 ? '99+' : activeReminderCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-obsidian-900 shadow-sm transition hover:border-crimson-500/40 hover:text-crimson-600 dark:border-white/10 dark:bg-obsidian-800/80 dark:text-amber-300 dark:hover:bg-obsidian-800"
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {/* Quick Add Student */}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="btn-primary !px-3.5 sm:!px-4"
          >
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Student</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            title={`Sign out (${user?.fullName || 'Account'})`}
            aria-label="Sign out"
            className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/80 px-3 text-xs font-semibold text-obsidian-900 shadow-sm transition hover:border-crimson-500/40 hover:text-crimson-600 dark:border-white/10 dark:bg-obsidian-800/80 dark:text-slate-200 dark:hover:bg-obsidian-800"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden xl:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
