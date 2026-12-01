import React, { useCallback, useEffect, useState } from 'react';
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Sun,
  Moon,
  ArrowLeft,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import BrandLogo from '../assets/BrandLogo';
import StudentForm from '../components/StudentForm';
import { studentService } from '../services/studentService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, registerStudentAccount } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [generatedId, setGeneratedId] = useState('');
  const [regServerErrors, setRegServerErrors] = useState({});

  const fetchNextId = useCallback(async () => {
    try {
      const id = await studentService.getNextStudentId();
      setGeneratedId(id);
    } catch {
      const yr = new Date().getFullYear();
      setGeneratedId(`STU-${yr}-0001`);
    }
  }, []);

  useEffect(() => {
    if (mode === 'register') {
      fetchNextId();
    }
  }, [mode, fetchNextId]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!identifier.trim() || !password) {
      setLoginError('Please enter your Email / Student ID and Password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ identifier: identifier.trim(), password });
      toast.success(res.message || 'Signed in successfully!');
    } catch (err) {
      setLoginError(err.message || 'Invalid login credentials');
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setIdentifier('admin@campusflow.edu');
    setPassword('Admin@123');
    setLoginError('');
  };

  const handleCreateAccountSubmit = async (payload) => {
    setSubmitting(true);
    setRegServerErrors({});
    try {
      const res = await registerStudentAccount(payload);
      toast.success(res.message || 'Student account created successfully!', 'Welcome to CAMPUSFLOW');
    } catch (err) {
      setRegServerErrors(err.errors || {});
      toast.error(err.message || 'Unable to create account', 'Registration Error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#fcf7f8] text-obsidian-900 transition-colors duration-300 dark:bg-obsidian-950 dark:text-rose-50">
      {/* Ambient Crimson Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 right-0 h-[28rem] w-[28rem] rounded-full bg-crimson-500/15 blur-3xl dark:bg-crimson-600/20" />
        <div className="absolute bottom-0 left-0 h-[26rem] w-[26rem] rounded-full bg-rose-500/15 blur-3xl dark:bg-rose-700/15" />
      </div>

      {/* Top Navigation Strip */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
        <div className="flex items-center gap-3 rounded-2xl bg-obsidian-950 px-4 py-2.5 shadow-lg">
          <BrandLogo />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setLoginError('');
              setRegServerErrors({});
            }}
            className="btn-secondary !py-2 text-xs"
          >
            {mode === 'login' ? (
              <>
                <UserPlus className="h-3.5 w-3.5 text-crimson-600" />
                Create Account
              </>
            ) : (
              <>
                <ArrowLeft className="h-3.5 w-3.5 text-crimson-600" />
                Back to Login
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200/80 bg-white/85 text-obsidian-900 shadow-sm transition hover:border-crimson-400 dark:border-white/10 dark:bg-obsidian-800/80 dark:text-amber-300"
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-8">
        {mode === 'login' ? (
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:pt-8">
            {/* Left Showcase Panel */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-rose-950 p-8 text-white shadow-2xl lg:col-span-6">
              <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-crimson-600/30 blur-3xl" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson-400/30 bg-crimson-500/15 px-3 py-1 text-xs font-semibold text-rose-200">
                <Sparkles className="h-3.5 w-3.5" />
                CAMPUSFLOW Portal
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Unified Student Registration &amp; Career Suite
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Sign in with your campus credentials or create a new student account to register your profile, build your digital portfolio, generate ATS resumes, take technical skill assessments, and track placements.
              </p>

              <div className="mt-8 space-y-3">
                {[
                  ['Full Student Registration', 'Auto-generated Student ID & MongoDB persistence'],
                  ['25 Skill Assessments (500 Qs)', 'Timed coding & CS tests with instant grading'],
                  ['Portfolios, Resumes & Placements', 'Shareable portfolio, PDF resumes & drive eligibility'],
                ].map(([title, desc]) => (
                  <div
                    key={title}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur"
                  >
                    <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" />
                    <div>
                      <p className="text-sm font-bold text-white">{title}</p>
                      <p className="text-xs text-slate-300">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Login Card */}
            <div className="glass-card p-7 sm:p-9 lg:col-span-6">
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-obsidian-900 dark:text-white">
                  Sign In to CAMPUSFLOW
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Enter your Email, Student ID, or Register Number and password
                </p>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300"
                >
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Email / Student ID / Register Number
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. student@university.edu or STU-2026-0001"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="input-field pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-crimson-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <LogIn className="h-4 w-4" />
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              {/* Create Account Callout */}
              <div className="mt-6 border-t border-rose-100 pt-5 dark:border-white/10">
                <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                  New student? Register your complete student profile and create your login account:
                </p>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="btn-secondary mt-3 w-full py-2.5 text-xs border-crimson-300 dark:border-crimson-500/40"
                >
                  <UserPlus className="h-4 w-4 text-crimson-600 dark:text-crimson-400" />
                  Create Account (Register Student)
                </button>
              </div>

              {/* Admin Demo Shortcut */}
              <div className="mt-5 rounded-2xl border border-crimson-500/20 bg-crimson-500/5 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-crimson-600 dark:text-crimson-400 shrink-0" />
                  <div className="text-[11px]">
                    <p className="font-bold text-obsidian-900 dark:text-white">Demo Admin Login</p>
                    <p className="font-mono text-slate-500 dark:text-slate-400">
                      admin@campusflow.edu / Admin@123
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemoAdmin}
                  className="rounded-lg bg-crimson-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-crimson-700"
                >
                  Use Demo Admin
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-obsidian-950 via-obsidian-900 to-rose-950 p-6 text-white shadow-xl sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-500/20 px-3 py-1 text-xs font-semibold text-rose-200">
                    <UserPlus className="h-3.5 w-3.5" />
                    New Student Account Registration
                  </span>
                  <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
                    Create Your CAMPUSFLOW Student Account
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    Fill in your personal, academic, contact, and guardian information below to register and sign in immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Already have an account? Sign In
                </button>
              </div>
            </div>

            <StudentForm
              mode="create"
              includePassword
              submitLabel="Create Account & Register"
              generatedId={generatedId}
              onRefreshId={fetchNextId}
              onSubmit={handleCreateAccountSubmit}
              submitting={submitting}
              serverErrors={regServerErrors}
              onCancel={() => setMode('login')}
            />
          </div>
        )}
      </main>
    </div>
  );
}
