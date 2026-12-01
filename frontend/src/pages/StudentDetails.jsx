import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  FileDown,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  User,
  ShieldCheck,
  Clock,
  Power,
  FolderKanban,
} from 'lucide-react';
import { studentService } from '../services/studentService';
import { exportStudentProfileToPDF } from '../services/exportService';
import { formatDate } from '../services/constants';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

const computeAge = (dobValue) => {
  if (!dobValue) return '—';
  const dob = new Date(dobValue);
  if (Number.isNaN(dob.getTime())) return '—';
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age -= 1;
  return `${age} years`;
};

function InfoItem({ label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-white/5 dark:bg-obsidian-950/40">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1 text-sm font-semibold text-obsidian-900 dark:text-slate-100 ${
          mono ? 'font-mono' : ''
        }`}
      >
        {value || '—'}
      </p>
    </div>
  );
}

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { settings } = useSettings();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getStudentById(id);
      setStudent(data);
    } catch (err) {
      setError(err.message || 'Student not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  const handleToggleStatus = async () => {
    if (!student) return;
    const nextStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    setUpdatingStatus(true);
    try {
      const res = await studentService.updateStatus(student._id, nextStatus);
      setStudent(res.data);
      toast.success(`Status updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!student) return;
    setDeleting(true);
    try {
      await studentService.deleteStudent(student._id);
      toast.success(`${student.fullName} has been permanently deleted.`);
      navigate('/students');
    } catch (err) {
      toast.error(err.message || 'Failed to delete student');
      setDeleting(false);
    }
  };

  const handleDownloadPDF = () => {
    exportStudentProfileToPDF(student, settings.institutionName);
    toast.success(`Downloaded PDF profile for ${student.fullName}`);
  };

  if (loading) return <LoadingSpinner label="Loading student profile..." fullHeight />;

  if (error || !student) {
    return (
      <div className="glass-card p-10 text-center">
        <h2 className="text-xl font-bold text-obsidian-900 dark:text-white">Student Not Found</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {error || 'The requested student record could not be located.'}
        </p>
        <button type="button" onClick={() => navigate('/students')} className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Return to Student Directory
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="btn-secondary !py-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleStatus}
            disabled={updatingStatus}
            className="btn-secondary !py-2 text-xs"
          >
            <Power className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
            {student.status === 'Active' ? 'Mark Inactive' : 'Mark Active'}
          </button>

          <button
            type="button"
            onClick={() => navigate(`/portfolio/${student._id}`)}
            className="btn-secondary !py-2 text-xs"
          >
            <FolderKanban className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
            Digital Portfolio
          </button>

          <button type="button" onClick={handleDownloadPDF} className="btn-secondary !py-2 text-xs">
            <FileDown className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={() => navigate(`/students/${student._id}/edit`)}
            className="btn-primary !py-2 text-xs"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="btn-danger !py-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Student
          </button>
        </div>
      </div>

      {/* Hero Profile Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-rose-950 p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-crimson-600/25 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar
              name={student.fullName}
              src={student.profilePhoto}
              size="xl"
              className="ring-4 ring-crimson-400/30"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-crimson-200">
                  {student.studentId}
                </span>
                <StatusBadge status={student.status} />
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {student.fullName}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {student.course} • {student.department} • {student.yearOfStudy}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-crimson-300" />
                  {student.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-crimson-300" />
                  {student.mobileNumber}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur sm:text-right">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-crimson-300">
              <Clock className="h-3.5 w-3.5" /> Registration Date
            </p>
            <p className="mt-1 text-base font-bold">{formatDate(student.createdAt)}</p>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Reg No: {student.registerNumber}
            </p>
          </div>
        </div>
      </div>

      {/* Details Sections Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Personal Information */}
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-crimson-500/15 text-crimson-600 dark:text-crimson-400">
              <User className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Personal Information
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <InfoItem label="Full Name" value={student.fullName} />
            <InfoItem label="Gender" value={student.gender} />
            <InfoItem label="Date of Birth" value={formatDate(student.dateOfBirth)} />
            <InfoItem label="Age" value={computeAge(student.dateOfBirth)} />
          </div>
        </div>

        {/* Academic Information */}
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <BookOpen className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Academic Information
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <InfoItem label="Student ID" value={student.studentId} mono />
            <InfoItem label="Register Number" value={student.registerNumber} mono />
            <InfoItem label="Department" value={student.department} />
            <InfoItem label="Course" value={student.course} />
            <InfoItem label="Year of Study" value={student.yearOfStudy} />
            <InfoItem label="Academic Semester" value={student.academicSemester} />
            <InfoItem label="Admission Date" value={formatDate(student.admissionDate)} />
            <InfoItem label="CGPA / Backlogs" value={`${student.cgpa ?? 7.5} CGPA • ${student.activeBacklogs ?? 0} Backlogs`} />
            <InfoItem label="Status" value={student.status} />
          </div>
        </div>

        {/* Contact Information */}
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <MapPin className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Contact &amp; Address
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <InfoItem label="Email Address" value={student.email} />
            <InfoItem label="Mobile Number" value={student.mobileNumber} mono />
            <div className="sm:col-span-2">
              <InfoItem label="Residential Address" value={student.address} />
            </div>
            <InfoItem label="City" value={student.city} />
            <InfoItem label="State & Pincode" value={`${student.state} - ${student.pincode}`} />
          </div>
        </div>

        {/* Guardian Information */}
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Guardian &amp; Audit Metadata
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <InfoItem label="Parent / Guardian Name" value={student.parentName} />
            <InfoItem label="Guardian Contact Number" value={student.parentContactNumber} mono />
            <InfoItem label="Registered On" value={formatDate(student.createdAt)} />
            <InfoItem label="Last Updated" value={formatDate(student.updatedAt)} />
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteOpen}
        title="Delete Student Profile"
        message={`Are you sure you want to permanently delete ${student.fullName} (${student.studentId})? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
