import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  Clock,
  ArrowUpRight,
  Building2,
  Sparkles,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { studentService } from '../services/studentService';
import { formatDate } from '../services/constants';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import { CardSkeleton } from '../components/LoadingSpinner';
import EmptyIllustration from '../assets/EmptyIllustration';
import { DepartmentBarChart, GenderDoughnutChart, MonthlyTrendChart } from '../components/Charts';
import { useToast } from '../context/ToastContext';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const loadStats = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await studentService.getStats();
      setStats(data);
    } catch (err) {
      toast.error(err.message || 'Unable to load dashboard statistics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadStats(false);
  }, [loadStats]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="glass-card h-80 lg:col-span-2 animate-pulse" />
          <div className="glass-card h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  const total = stats?.totalStudents || 0;
  const active = stats?.activeStudents || 0;
  const inactive = stats?.inactiveStudents || 0;
  const recentWeek = stats?.recentlyRegisteredCount || 0;
  const male = stats?.genderStats?.Male || 0;
  const female = stats?.genderStats?.Female || 0;
  const other = stats?.genderStats?.Other || 0;
  const activePercent = total > 0 ? Math.round((active / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-obsidian-950 via-obsidian-900 to-rose-950 p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-crimson-500/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-rose-500/20 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson-400/30 bg-crimson-500/15 px-3 py-1 text-xs font-semibold text-crimson-200">
              <Sparkles className="h-3.5 w-3.5" />
              Live Campus Overview
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome to CAMPUSFLOW Student Suite
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Real-time registration metrics, department distributions, and instant student lifecycle management connected directly to MongoDB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadStats(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="btn-primary shadow-glow"
            >
              <UserPlus className="h-4 w-4" />
              Add New Student
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Registered"
          value={total}
          subtitle={`${stats?.departmentStats?.length || 0} departments active`}
          badge="All Records"
          icon={Users}
          accent="violet"
        />
        <StatCard
          title="Active Students"
          value={active}
          subtitle={`${inactive} inactive accounts`}
          badge={`${activePercent}% active`}
          icon={UserCheck}
          accent="emerald"
        />
        <StatCard
          title="Recently Registered"
          value={recentWeek}
          subtitle={`${stats?.last30DaysCount || 0} in last 30 days`}
          badge="Last 7 Days"
          icon={Clock}
          accent="sky"
        />
        <StatCard
          title="Gender Ratio"
          value={`${male}M / ${female}F`}
          subtitle={other > 0 ? `${other} Other identified` : 'Male & Female distribution'}
          badge={total > 0 ? `${Math.round((male / total) * 100)}% / ${Math.round((female / total) * 100)}%` : '0%'}
          icon={Building2}
          accent="navy"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Registration Analytics Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly student registrations over the last 6 months
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-600 hover:text-crimson-700 dark:text-crimson-400"
            >
              Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-72">
            <MonthlyTrendChart data={stats?.monthlyRegistrations || []} />
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="mb-5">
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Gender Demographics
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown across registered students
            </p>
          </div>
          <div className="h-72">
            {total > 0 ? (
              <GenderDoughnutChart genderStats={stats?.genderStats} />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No gender data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Department Stats & Activity Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Department-wise Student Statistics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enrollment distribution across academic departments
              </p>
            </div>
          </div>
          {stats?.departmentStats?.length > 0 ? (
            <div className="h-72">
              <DepartmentBarChart data={stats.departmentStats} />
            </div>
          ) : (
            <EmptyIllustration
              title="No Department Data Yet"
              subtitle="Register your first student to visualize department-wise analytics."
            />
          )}
        </div>

        {/* Registration Activity Timeline */}
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-crimson-500" />
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Activity Timeline
              </h3>
            </div>
          </div>

          {stats?.activityTimeline?.length > 0 ? (
            <div className="relative space-y-4 pl-4 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-slate-200 dark:before:bg-white/10">
              {stats.activityTimeline.slice(0, 6).map((item) => (
                <div
                  key={`${item._id}-${item.timestamp}`}
                  onClick={() => navigate(`/students/${item._id}`)}
                  className="group relative cursor-pointer rounded-xl p-2 transition hover:bg-crimson-500/5"
                >
                  <span
                    className={`absolute -left-[13px] top-3.5 h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-obsidian-900 ${
                      item.action === 'New Registration' ? 'bg-crimson-600' : 'bg-sky-500'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-obsidian-900 group-hover:text-crimson-600 dark:text-white dark:group-hover:text-crimson-400">
                      {item.fullName}
                    </p>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.action} • <span className="font-mono">{item.studentId}</span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-400">No recent activity recorded</p>
          )}
        </div>
      </div>

      {/* Recent Student Registrations */}
      <div className="glass-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-white/10">
          <div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Recent Student Registrations
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest enrolled students in the database
            </p>
          </div>
          <Link to="/students" className="btn-secondary !py-2 !px-3.5 text-xs">
            View All Students
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats?.recentStudents?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Student ID</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Course &amp; Year</th>
                  <th className="px-6 py-3.5">Registered</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {stats.recentStudents.map((student) => (
                  <tr
                    key={student._id}
                    onClick={() => navigate(`/students/${student._id}`)}
                    className="cursor-pointer transition hover:bg-crimson-500/5"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.fullName} src={student.profilePhoto} size="sm" />
                        <div>
                          <p className="font-semibold text-obsidian-900 dark:text-white">
                            {student.fullName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-crimson-600 dark:text-crimson-400">
                      {student.studentId}
                    </td>
                    <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                      {student.department}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {student.course} • {student.yearOfStudy}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(student.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={student.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyIllustration
            title="No Students Registered Yet"
            subtitle="Get started by registering your first student record into MongoDB."
            action={
              <button type="button" onClick={() => navigate('/register')} className="btn-primary">
                <UserPlus className="h-4 w-4" />
                Register First Student
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
