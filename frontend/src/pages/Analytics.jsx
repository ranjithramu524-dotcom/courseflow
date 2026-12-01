import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, GraduationCap, Layers, RefreshCw, TrendingUp, Users } from 'lucide-react';
import { studentService } from '../services/studentService';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import { CardSkeleton } from '../components/LoadingSpinner';
import EmptyIllustration from '../assets/EmptyIllustration';
import {
  DepartmentBarChart,
  GenderDoughnutChart,
  MonthlyTrendChart,
  YearDistributionChart,
} from '../components/Charts';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentService.getStats();
      setStats(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-card h-80 animate-pulse" />
          <div className="glass-card h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  const total = stats?.totalStudents || 0;
  const activeRate = total > 0 ? Math.round(((stats?.activeStudents || 0) / total) * 100) : 0;

  if (total === 0) {
    return (
      <div className="glass-card p-6">
        <EmptyIllustration
          title="Analytics Will Appear Here"
          subtitle="Register students first to unlock department breakdowns, registration trends, and demographic charts."
          action={
            <button type="button" onClick={() => navigate('/register')} className="btn-primary">
              Register First Student
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time institutional metrics computed directly from MongoDB aggregations.
        </p>
        <button type="button" onClick={loadAnalytics} className="btn-secondary !py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Metrics
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Enrollment"
          value={total}
          subtitle="Registered across all programs"
          icon={Users}
          accent="violet"
        />
        <StatCard
          title="Active Retention Rate"
          value={`${activeRate}%`}
          subtitle={`${stats?.activeStudents || 0} active students`}
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          title="Active Departments"
          value={stats?.departmentStats?.length || 0}
          subtitle="With enrolled students"
          icon={Layers}
          accent="sky"
        />
        <StatCard
          title="Programs / Courses"
          value={stats?.courseStats?.length || 0}
          subtitle={`${stats?.last30DaysCount || 0} joined last 30 days`}
          icon={GraduationCap}
          accent="navy"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            6-Month Registration Velocity
          </h3>
          <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
            New student onboarding volume over time
          </p>
          <div className="h-72">
            <MonthlyTrendChart data={stats?.monthlyRegistrations || []} />
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Year of Study Distribution
          </h3>
          <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
            Cohort distribution across academic years
          </p>
          <div className="h-72">
            <YearDistributionChart data={stats?.yearStats || []} />
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Department Comparison
          </h3>
          <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
            Headcount per department
          </p>
          <div className="h-72">
            <DepartmentBarChart data={stats?.departmentStats || []} />
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Gender Composition
          </h3>
          <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
            Proportion of Male, Female, and Other students
          </p>
          <div className="h-72">
            <GenderDoughnutChart genderStats={stats?.genderStats} />
          </div>
        </div>
      </div>

      {/* Department-wise Detailed Breakdown */}
      <div className="glass-card p-6">
        <div className="mb-5 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-crimson-500" />
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Department-wise Active Breakdown
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(stats?.departmentStats || []).map((dept) => {
            const pct = total > 0 ? Math.round((dept.count / total) * 100) : 0;
            return (
              <div
                key={dept.department}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-obsidian-950/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-obsidian-900 dark:text-white">{dept.department}</p>
                  <span className="font-mono text-xs font-bold text-crimson-600 dark:text-crimson-400">
                    {dept.count} students ({pct}%)
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-crimson-600 to-rose-500 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {dept.activeCount} active • {dept.count - dept.activeCount} inactive
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
