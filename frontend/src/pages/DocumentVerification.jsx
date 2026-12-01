import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  ExternalLink,
  Trash2,
  Search,
} from 'lucide-react';
import { verificationService } from '../services/verificationService';
import { studentService } from '../services/studentService';
import { formatDate, getPhotoUrl } from '../services/constants';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';

const DOCUMENT_TYPES = [
  'National ID / Aadhaar',
  'College ID Card',
  'Passport / Driving License',
  'Academic Transcript',
  'Degree / Provisional Certificate',
  'Skill / Course Certificate',
  'Transfer Certificate',
  'Other',
];

export default function DocumentVerification() {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [uploadForm, setUploadForm] = useState({
    studentId: '',
    documentType: 'National ID / Aadhaar',
    documentTitle: '',
    documentNumber: '',
    file: null,
  });

  const [reviewRemarks, setReviewRemarks] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [verRes, stuRes] = await Promise.all([
        verificationService.getAll({ status: statusFilter, documentType: typeFilter, search }),
        studentService.getStudents({ limit: 200 }),
      ]);
      setDocs(verRes.data || []);
      setSummary(verRes.summary || { total: 0, pending: 0, approved: 0, rejected: 0 });
      setStudents(stuRes.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load verification documents');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, search, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      toast.error('Please choose a PDF or image file to upload.');
      return;
    }
    setSubmitting(true);
    try {
      await verificationService.upload(uploadForm);
      toast.success('Document uploaded and queued for verification!');
      setUploadForm({
        studentId: '',
        documentType: 'National ID / Aadhaar',
        documentTitle: '',
        documentNumber: '',
        file: null,
      });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (docId, status) => {
    try {
      await verificationService.review(docId, {
        status,
        remarks: reviewRemarks[docId] || (status === 'Approved' ? 'Verified and approved' : 'Document rejected'),
        reviewedBy: 'Campus Admin',
      });
      toast.success(`Document ${status.toLowerCase()} successfully`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update verification status');
    }
  };

  const handleDelete = async (docId) => {
    try {
      await verificationService.remove(docId);
      toast.info('Document deleted');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete document');
    }
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Documents" value={summary.total} icon={FileText} accent="violet" />
        <StatCard title="Pending Review" value={summary.pending} icon={Clock} accent="sky" />
        <StatCard title="Approved" value={summary.approved} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Rejected" value={summary.rejected} icon={XCircle} accent="rose" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload Form */}
        <form onSubmit={handleUpload} className="glass-card p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
            <Upload className="h-4.5 w-4.5 text-crimson-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Submit Document for Verification
            </h3>
          </div>

          <select
            required
            value={uploadForm.studentId}
            onChange={(e) => setUploadForm((p) => ({ ...p, studentId: e.target.value }))}
            className="input-field"
          >
            <option value="">Select Student *</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.fullName} ({s.studentId})
              </option>
            ))}
          </select>

          <select
            value={uploadForm.documentType}
            onChange={(e) => setUploadForm((p) => ({ ...p, documentType: e.target.value }))}
            className="input-field"
          >
            {DOCUMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            value={uploadForm.documentTitle}
            onChange={(e) => setUploadForm((p) => ({ ...p, documentTitle: e.target.value }))}
            placeholder="Document Title (e.g. Semester 5 Marksheet)"
            className="input-field"
          />

          <input
            type="text"
            value={uploadForm.documentNumber}
            onChange={(e) => setUploadForm((p) => ({ ...p, documentNumber: e.target.value }))}
            placeholder="Document / Certificate ID Number (optional)"
            className="input-field font-mono"
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Attach Certificate or ID Proof (PDF, JPG, PNG, WEBP) *
            </label>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setUploadForm((p) => ({ ...p, file: e.target.files?.[0] || null }))}
              className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-crimson-500/15 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-crimson-700 hover:file:bg-crimson-500/25 dark:file:text-crimson-300"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Upload className="h-4 w-4" />
            {submitting ? 'Uploading...' : 'Upload Document'}
          </button>
        </form>

        {/* Verification Queue */}
        <div className="space-y-4 lg:col-span-2">
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student, title, or doc number..."
                className="input-field !py-2 pl-9 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field !py-2 text-xs w-36"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field !py-2 text-xs w-44"
            >
              <option value="All">All Types</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading verification queue..." />
          ) : docs.length === 0 ? (
            <div className="glass-card p-10 text-center text-sm text-slate-500">
              No verification documents match the current filters.
            </div>
          ) : (
            docs.map((doc) => {
              const badgeColor =
                doc.status === 'Approved'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : doc.status === 'Rejected'
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300';

              return (
                <div key={doc._id} className="glass-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={doc.student?.fullName} src={doc.student?.profilePhoto} size="sm" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-obsidian-900 dark:text-white">
                            {doc.documentTitle}
                          </h4>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeColor}`}>
                            {doc.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {doc.student?.fullName} ({doc.student?.studentId}) • {doc.documentType}
                          {doc.documentNumber ? ` • #${doc.documentNumber}` : ''}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Submitted {formatDate(doc.createdAt)}
                          {doc.reviewedAt ? ` • Reviewed ${formatDate(doc.reviewedAt)} by ${doc.reviewedBy}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={getPhotoUrl(doc.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary !py-1.5 !px-3 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> View File
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc._id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {doc.remarks && (
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-obsidian-950/50 dark:text-slate-300">
                      <strong>Admin Remarks:</strong> {doc.remarks}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                    <input
                      type="text"
                      value={reviewRemarks[doc._id] ?? ''}
                      onChange={(e) => setReviewRemarks((p) => ({ ...p, [doc._id]: e.target.value }))}
                      placeholder="Add verification remarks (optional)..."
                      className="input-field !py-1.5 text-xs flex-1 min-w-[200px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleReview(doc._id, 'Approved')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(doc._id, 'Rejected')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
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
