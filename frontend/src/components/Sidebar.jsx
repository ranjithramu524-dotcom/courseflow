import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  FolderKanban,
  Briefcase,
  ShieldCheck,
  BellRing,
  FileText,
  Terminal,
  Compass,
  Users2,
  Award,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../assets/BrandLogo';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/register', label: 'Register Student', icon: UserPlus },
  { to: '/students', label: 'Manage Students', icon: Users },
  { to: '/portfolios', label: 'Digital Portfolios', icon: FolderKanban },
  { to: '/resume-builder', label: 'Resume Builder', icon: FileText },
  { to: '/assessments', label: 'Skill Assessments', icon: Terminal },
  { to: '/recommendations', label: 'Course Recommender', icon: Compass },
  { to: '/placements', label: 'Placement Tracker', icon: Briefcase },
  { to: '/alumni', label: 'Alumni Network', icon: Users2 },
  { to: '/events', label: 'Event Certificates', icon: Award },
  { to: '/verification', label: 'Doc Verification', icon: ShieldCheck },
  { to: '/reminders', label: 'Smart Reminders', icon: BellRing },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { settings } = useSettings();
  const { user, student } = useAuth();

  const renderLinks = (isMobile = false) => (
    <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `group relative flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-gradient-to-r from-crimson-600/90 to-rose-600/80 text-white shadow-lg shadow-crimson-600/25'
                : 'text-slate-300/80 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-crimson-300'
                }`}
              />
              {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
              {isActive && (!collapsed || isMobile) && (
                <span className="ml-auto h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-gradient-to-b from-obsidian-950 via-obsidian-900 to-obsidian-950 border-r border-white/10 transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-68 w-68'
        }`}
        style={{ width: collapsed ? '5rem' : '16.5rem' }}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-4">
          <BrandLogo collapsed={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-crimson-600 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderLinks(false)}

        {!collapsed && (
          <div className="m-3 rounded-2xl border border-crimson-500/20 bg-gradient-to-br from-crimson-600/15 via-rose-600/10 to-transparent p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-crimson-300">
              <Sparkles className="h-4 w-4" />
              <span>{user?.role === 'admin' ? 'Administrator' : student?.studentId || 'Student Account'}</span>
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-white">{user?.fullName || settings.institutionName}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {settings.institutionName} • {settings.academicYear}
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-obsidian-950/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-gradient-to-b from-obsidian-950 via-obsidian-900 to-obsidian-950 shadow-2xl">
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(true)}
            <div className="m-4 rounded-2xl border border-crimson-500/20 bg-crimson-600/10 p-4">
              <p className="truncate text-sm font-bold text-white">{settings.institutionName}</p>
              <p className="mt-0.5 text-xs text-slate-400">Session {settings.academicYear}</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
