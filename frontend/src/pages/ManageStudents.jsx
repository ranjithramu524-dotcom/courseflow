import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Download,
  Eye,
  Pencil,
  Trash2,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { useStudents } from '../hooks/useStudents';
import { useDebounce } from '../hooks/useDebounce';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { studentService } from '../services/studentService';
import { exportStudentsToCSV } from '../services/exportService';
import { COURSES, DEPARTMENTS, GENDERS, YEARS_OF_STUDY } from '../services/constants';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import { TableSkeleton } from '../components/LoadingSpinner';
import EmptyIllustration from '../assets/EmptyIllustration';

export default function ManageStudents() {
  const navigate = useNavigate();
  const toast = useToast();
  const { settings } = useSettings();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [department, setDepartment] = useState('All');
  const [course, setCourse] = useState('All');
  const [year, setYear] = useState('All');
  const [gender, setGender] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(settings.defaultPageSize || 10);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const { students, pagination, loading, error, setParams, refetch } = useStudents({
    search: '',
    department: 'All',
    course: 'All',
    year: 'All',
    gender: 'All',
    status: 'All',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: settings.defaultPageSize || 10,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, department, course, year, gender, status, sortBy, sortOrder, limit]);

  useEffect(() => {
    setParams({
      search: debouncedSearch,
      department,
      course,
      year,
      gender,
      status,
      sortBy,
      sortOrder,
      page,
      limit,
    });
  }, [debouncedSearch, department, course, year, gender, status, sortBy, sortOrder, page, limit, setParams]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDepartment('All');
    setCourse('All');
    setYear('All');
    setGender('All');
    setStatus('All');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const handleToggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleToggleStatus = async (student) => {
    const nextStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    setTogglingId(student._id);
    try {
      await studentService.updateStatus(student._id, nextStatus);
      toast.success(`${student.fullName} is now ${nextStatus}`);
      await refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.deleteStudent(deleteTarget._id);
      toast.success(`${deleteTarget.fullName} has been permanently deleted.`);
      setDeleteTarget(null);
      await refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const res = await studentService.getStudents({
        search: debouncedSearch,
        department,
        course,
        year,
        gender,
        status,
        sortBy,
        sortOrder,
        page: 1,
        limit: 500,
      });
      const records = res.data || [];
      if (records.length === 0) {
        toast.info('No student records match the current filters to export.');
      } else {
        exportStudentsToCSV(records, 'campusflow_students');
        toast.success(`Exported ${records.length} student record(s) to CSV.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const hasActiveFilters =
    searchInput ||
    department !== 'All' ||
    course !== 'All' ||
    year !== 'All' ||
    gender !== 'All' ||
    status !== 'All';

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Search, Actions, Export */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Student Name, ID, Register Number, or Email..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasActiveFilters && (
              <button type="button" onClick={handleResetFilters} className="btn-secondary !py-2 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={exporting || pagination.total === 0}
              className="btn-secondary !py-2 text-xs"
            >
              <Download className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="btn-primary !py-2 text-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Register Student
            </button>
          </div>
        </div>

        {/* Multi-Filters & Sort Bar */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-white/10 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Filter className="h-3 w-3" /> Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Course
            </label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="All">All Courses</option>
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Year of Study
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="All">All Years</option>
              {YEARS_OF_STUDY.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="All">All Genders</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <ArrowUpDown className="h-3 w-3" /> Sort By
            </label>
            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [field, ord] = e.target.value.split(':');
                setSortBy(field);
                setSortOrder(ord);
              }}
              className="input-field !py-2 text-xs"
            >
              <option value="createdAt:desc">Newest Registered</option>
              <option value="createdAt:asc">Oldest Registered</option>
              <option value="fullName:asc">Name (A → Z)</option>
              <option value="fullName:desc">Name (Z → A)</option>
              <option value="studentId:asc">Student ID (Asc)</option>
              <option value="studentId:desc">Student ID (Desc)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-card overflow-hidden">
        {error && (
          <div className="border-b border-rose-500/20 bg-rose-500/10 px-6 py-4 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={6} />
        ) : students.length === 0 ? (
          <EmptyIllustration
            title={hasActiveFilters ? 'No Matching Students Found' : 'No Students Registered Yet'}
            subtitle={
              hasActiveFilters
                ? 'Try adjusting your search keywords or clearing active filters.'
                : 'Add your first student record to start managing enrollments.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" onClick={handleResetFilters} className="btn-secondary">
                  Reset All Filters
                </button>
              ) : (
                <button type="button" onClick={() => navigate('/register')} className="btn-primary">
                  <UserPlus className="h-4 w-4" />
                  Register New Student
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSort('studentId')}
                        className="inline-flex items-center gap-1 hover:text-crimson-600"
                      >
                        Student ID <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSort('fullName')}
                        className="inline-flex items-center gap-1 hover:text-crimson-600"
                      >
                        Student <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5">Register No.</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Year</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {students.map((student) => (
                    <tr
                      key={student._id}
                      className="group transition hover:bg-crimson-500/5"
                    >
                      <td className="whitespace-nowrap px-5 font-mono text-xs font-bold text-crimson-600 dark:text-crimson-400">
                        {student.studentId}
                      </td>
                      <td className={`px-5 ${settings.compactTable ? 'py-2.5' : 'py-3.5'}`}>
                        <div className="flex items-center gap-3">
                          <Avatar name={student.fullName} src={student.profilePhoto} size="sm" />
                          <button
                            type="button"
                            onClick={() => navigate(`/students/${student._id}`)}
                            className="text-left font-semibold text-obsidian-900 transition hover:text-crimson-600 dark:text-white dark:hover:text-crimson-400"
                          >
                            {student.fullName}
                          </button>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {student.registerNumber}
                      </td>
                      <td className="px-5 text-slate-700 dark:text-slate-300">
                        <span className="block max-w-[170px] truncate" title={student.department}>
                          {student.department}
                        </span>
                      </td>
                      <td className="px-5 text-xs text-slate-600 dark:text-slate-400">
                        {student.email}
                      </td>
                      <td className="whitespace-nowrap px-5 text-xs text-slate-600 dark:text-slate-400">
                        {student.mobileNumber}
                      </td>
                      <td className="whitespace-nowrap px-5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {student.yearOfStudy}
                      </td>
                      <td className="px-5">
                        <StatusBadge
                          status={student.status}
                          disabled={togglingId === student._id}
                          onClick={() => handleToggleStatus(student)}
                        />
                      </td>
                      <td className="px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(`/students/${student._id}`)}
                            title="View Details"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-crimson-500/15 hover:text-crimson-600 dark:text-slate-400 dark:hover:text-crimson-300"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/students/${student._id}/edit`)}
                            title="Edit Student"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-sky-500/15 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(student)}
                            title="Delete Student"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-6 py-4 dark:border-white/10 sm:flex-row">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Showing{' '}
                  <strong className="text-obsidian-900 dark:text-white">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </strong>{' '}
                  to{' '}
                  <strong className="text-obsidian-900 dark:text-white">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </strong>{' '}
                  of <strong className="text-obsidian-900 dark:text-white">{pagination.total}</strong> records
                </span>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  aria-label="Rows per page"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-obsidian-900"
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size} / page
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="btn-secondary !px-3 !py-1.5 text-xs disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <span className="px-3 text-xs font-semibold text-obsidian-900 dark:text-white">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="btn-secondary !px-3 !py-1.5 text-xs disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete ${deleteTarget.fullName} (${deleteTarget.studentId})? This will remove all associated data from MongoDB.`
            : ''
        }
        confirmLabel="Delete Permanently"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
