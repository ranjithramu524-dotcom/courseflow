import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  BookOpenCheck,
  CreditCard,
  FileWarning,
  AlertOctagon,
  Plus,
  Check,
  Trash2,
  X,
  RotateCcw,
} from 'lucide-react';
import { reminderService } from '../services/reminderService';
import { studentService } from '../services/studentService';
import { DEPARTMENTS, formatDate } from '../services/constants';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CATEGORIES = ['Exam', 'Fee Payment', 'Assignment', 'Attendance Warning'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const CATEGORY_META = {
  Exam: { icon: BookOpenCheck, color: 'text-crimson-600 bg-crimson-500/15 dark:text-crimson-300' },
  'Fee Payment': { icon: CreditCard, color: 'text-emerald-600 bg-emerald-500/15 dark:text-emerald-300' },
  Assignment: { icon: FileWarning, color: 'text-sky-600 bg-sky-500/15 dark:text-sky-300' },
  'Attendance Warning': { icon: AlertOctagon, color: 'text-rose-600 bg-rose-500/15 dark:text-rose-300' },
};

const URGENCY_BADGE = {
  Overdue: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  'Due Today': 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  'Due Soon': 'bg-crimson-500/15 text-crimson-700 dark:text-crimson-300',
  Upcoming: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  Resolved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

export default function SmartReminders() {
  const toast = useToast();
  const [reminders, setReminders] = useState([]);
  const [summary, setSummary] = useState({
    totalActive: 0,
    overdueCount: 0,
    dueSoonCount: 0,
    byCategory: {},
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('Active');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [form, setForm] = useState({
    title: '',
    category: 'Exam',
    dueDate: '',
    priority: 'High',
    targetType: 'All Students',
    department: '',
    studentId: '',
    amountDue: '',
    attendancePercent: '',
    description: '',
  });

  const loadReminders = useCallback(async () => {
    setLoading(true);
    try {
      const [remRes, stuRes] = await Promise.all([
        reminderService.getAll({
          category: categoryFilter,
          status: statusFilter,
          priority: priorityFilter,
        }),
        studentService.getStudents({ limit: 200 }),
      ]);
      setReminders(remRes.data || []);
      setSummary(remRes.summary || { totalActive: 0, overdueCount: 0, dueSoonCount: 0, byCategory: {} });
      setStudents(stuRes.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, priorityFilter, toast]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await reminderService.create(form);
      toast.success('Smart reminder created!');
      setForm({
        title: '',
        category: 'Exam',
        dueDate: '',
        priority: 'High',
        targetType: 'All Students',
        department: '',
        studentId: '',
        amountDue: '',
        attendancePercent: '',
        description: '',
      });
      await loadReminders();
    } catch (err) {
      toast.error(err.message || 'Failed to create reminder');
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await reminderService.updateStatus(id, nextStatus);
      toast.success(`Reminder marked as ${nextStatus}`);
      await loadReminders();
    } catch (err) {
      toast.error(err.message || 'Failed to update reminder');
    }
  };

  const handleDelete = async (id) => {
    try {
      await reminderService.remove(id);
      toast.info('Reminder deleted');
      await loadReminders();
    } catch (err) {
      toast.error(err.message || 'Failed to delete reminder');
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Reminders"
          value={summary.totalActive}
          subtitle={`${summary.overdueCount} overdue • ${summary.dueSoonCount} due soon`}
          icon={BellRing}
          accent="violet"
        />
        <StatCard
          title="Exam & Assignments"
          value={(summary.byCategory?.Exam || 0) + (summary.byCategory?.Assignment || 0)}
          subtitle={`${summary.byCategory?.Exam || 0} exams • ${summary.byCategory?.Assignment || 0} assignments`}
          icon={BookOpenCheck}
          accent="sky"
        />
        <StatCard
          title="Fee Deadlines"
          value={summary.byCategory?.['Fee Payment'] || 0}
          subtitle="Pending tuition / exam fees"
          icon={CreditCard}
          accent="emerald"
        />
        <StatCard
          title="Attendance Warnings"
          value={summary.byCategory?.['Attendance Warning'] || 0}
          subtitle="Low-attendance alerts"
          icon={AlertOctagon}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Create Reminder Form */}
        <form onSubmit={handleCreate} className="glass-card p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
            <BellRing className="h-4.5 w-4.5 text-crimson-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Create Smart Reminder</h3>
          </div>

          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Reminder Title (e.g. Semester 5 Mid-Term Exam)"
            className="input-field"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="input-field"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              className="input-field"
            >
              {PRIORITIES.map((pr) => (
                <option key={pr} value={pr}>
                  {pr} Priority
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">Due Date *</label>
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="input-field"
            />
          </div>

          <select
            value={form.targetType}
            onChange={(e) => setForm((p) => ({ ...p, targetType: e.target.value }))}
            className="input-field"
          >
            <option value="All Students">All Students</option>
            <option value="Department">Specific Department</option>
            <option value="Individual Student">Individual Student</option>
          </select>

          {form.targetType === 'Department' && (
            <select
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              className="input-field"
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}

          {form.targetType === 'Individual Student' && (
            <select
              value={form.studentId}
              onChange={(e) => setForm((p) => ({ ...p, studentId: e.target.value }))}
              className="input-field"
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.studentId})
                </option>
              ))}
            </select>
          )}

          {form.category === 'Fee Payment' && (
            <input
              type="number"
              min="0"
              value={form.amountDue}
              onChange={(e) => setForm((p) => ({ ...p, amountDue: e.target.value }))}
              placeholder="Fee Amount Due (₹ / $)"
              className="input-field"
            />
          )}

          {form.category === 'Attendance Warning' && (
            <input
              type="number"
              min="0"
              max="100"
              value={form.attendancePercent}
              onChange={(e) => setForm((p) => ({ ...p, attendancePercent: e.target.value }))}
              placeholder="Current Attendance % (e.g. 68)"
              className="input-field"
            />
          )}

          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Instructions, venue, or alert details..."
            className="input-field"
          />

          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Create Reminder
          </button>
        </form>

        {/* Reminder Feed */}
        <div className="space-y-4 lg:col-span-2">
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field !py-2 text-xs w-44"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="input-field !py-2 text-xs w-40"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((pr) => (
                <option key={pr} value={pr}>
                  {pr}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field !py-2 text-xs w-36"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Dismissed">Dismissed</option>
            </select>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading reminders..." />
          ) : reminders.length === 0 ? (
            <div className="glass-card p-10 text-center text-sm text-slate-500">
              No reminders match the selected filters.
            </div>
          ) : (
            reminders.map((rem) => {
              const meta = CATEGORY_META[rem.category] || CATEGORY_META.Exam;
              const Icon = meta.icon;
              return (
                <div key={rem._id} className="glass-card-hover p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${meta.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-obsidian-900 dark:text-white">{rem.title}</h4>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              URGENCY_BADGE[rem.urgency] || URGENCY_BADGE.Upcoming
                            }`}
                          >
                            {rem.urgency}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                            {rem.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {rem.category} • Due: {formatDate(rem.dueDate)} • Target:{' '}
                          {rem.targetType === 'Individual Student' && rem.student
                            ? `${rem.student.fullName} (${rem.student.studentId})`
                            : rem.targetType === 'Department'
                            ? rem.department || 'Department'
                            : 'All Students'}
                        </p>
                        {(rem.amountDue !== undefined || rem.attendancePercent !== undefined) && (
                          <p className="mt-1 font-mono text-xs font-semibold text-crimson-600 dark:text-crimson-400">
                            {rem.amountDue !== undefined ? `Amount Due: ${rem.amountDue}` : ''}
                            {rem.attendancePercent !== undefined ? `Attendance: ${rem.attendancePercent}%` : ''}
                          </p>
                        )}
                        {rem.description && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {rem.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {rem.status === 'Active' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(rem._id, 'Completed')}
                            title="Mark Completed"
                            className="rounded-xl bg-emerald-500/15 p-2 text-emerald-600 transition hover:bg-emerald-500/25 dark:text-emerald-300"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(rem._id, 'Dismissed')}
                            title="Dismiss"
                            className="rounded-xl bg-slate-500/15 p-2 text-slate-600 transition hover:bg-slate-500/25 dark:text-slate-300"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(rem._id, 'Active')}
                          title="Reopen Reminder"
                          className="rounded-xl bg-crimson-500/15 p-2 text-crimson-600 transition hover:bg-crimson-500/25 dark:text-crimson-300"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(rem._id)}
                        title="Delete Reminder"
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
