import React, { useCallback, useEffect, useState } from 'react';
import {
  Users2,
  Briefcase,
  MapPin,
  MessageSquarePlus,
  Check,
  X,
  Plus,
  Trash2,
  Search,
  Linkedin,
} from 'lucide-react';
import { alumniService } from '../services/alumniService';
import { studentService } from '../services/studentService';
import { COURSES, DEPARTMENTS, formatDate } from '../services/constants';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';

const TOPICS = [
  'Career Guidance',
  'Resume Review',
  'Mock Interview',
  'Project Mentorship',
  'Higher Studies',
];

export default function AlumniNetwork() {
  const toast = useToast();
  const [tab, setTab] = useState('directory');
  const [alumni, setAlumni] = useState([]);
  const [mentorships, setMentorships] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [showAddAlumni, setShowAddAlumni] = useState(false);

  const [alumniForm, setAlumniForm] = useState({
    fullName: '',
    email: '',
    graduationYear: '2022',
    department: 'Computer Science',
    course: 'B.Tech',
    currentCompany: '',
    jobTitle: '',
    location: '',
    skills: '',
    linkedinUrl: '',
    bio: '',
  });

  const [requestTarget, setRequestTarget] = useState(null);
  const [reqForm, setReqForm] = useState({
    studentId: '',
    topic: 'Career Guidance',
    preferredSlot: '',
    message: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [al, men, st] = await Promise.all([
        alumniService.getAlumni({ department: deptFilter, search }),
        alumniService.getMentorships(),
        studentService.getStudents({ limit: 200 }),
      ]);
      setAlumni(al || []);
      setMentorships(men || []);
      const stuList = st.data || [];
      setStudents(stuList);
      if (stuList.length > 0 && !reqForm.studentId) {
        setReqForm((p) => ({ ...p, studentId: stuList[0]._id }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load alumni network');
    } finally {
      setLoading(false);
    }
  }, [deptFilter, search, toast, reqForm.studentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddAlumni = async (e) => {
    e.preventDefault();
    try {
      await alumniService.createAlumni(alumniForm);
      toast.success(`${alumniForm.fullName} added to Alumni Network`);
      setShowAddAlumni(false);
      setAlumniForm({
        fullName: '',
        email: '',
        graduationYear: '2022',
        department: 'Computer Science',
        course: 'B.Tech',
        currentCompany: '',
        jobTitle: '',
        location: '',
        skills: '',
        linkedinUrl: '',
        bio: '',
      });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to add alumni');
    }
  };

  const handleDeleteAlumni = async (id) => {
    try {
      await alumniService.deleteAlumni(id);
      toast.info('Alumni profile removed');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to remove alumni');
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!requestTarget || !reqForm.studentId) {
      toast.error('Please select a registered student to send a mentorship request.');
      return;
    }
    try {
      await alumniService.requestMentorship({
        studentId: reqForm.studentId,
        alumniId: requestTarget._id,
        topic: reqForm.topic,
        preferredSlot: reqForm.preferredSlot,
        message: reqForm.message,
      });
      toast.success(`Mentorship request sent to ${requestTarget.fullName}`);
      setRequestTarget(null);
      setReqForm((p) => ({ ...p, preferredSlot: '', message: '' }));
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to send request');
    }
  };

  const handleUpdateMentorship = async (id, status) => {
    try {
      await alumniService.updateMentorshipStatus(id, status);
      toast.success(`Mentorship status updated to ${status}`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  if (loading && alumni.length === 0) return <LoadingSpinner label="Connecting to Alumni Network..." fullHeight />;

  return (
    <div className="space-y-6">
      {/* Header Tabs & Add */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('directory')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              tab === 'directory'
                ? 'bg-gradient-to-r from-crimson-600 to-rose-700 text-white shadow'
                : 'glass-card text-slate-600 dark:text-slate-300'
            }`}
          >
            Alumni Mentors ({alumni.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('mentorships')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              tab === 'mentorships'
                ? 'bg-gradient-to-r from-crimson-600 to-rose-700 text-white shadow'
                : 'glass-card text-slate-600 dark:text-slate-300'
            }`}
          >
            Mentorship Requests ({mentorships.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAddAlumni((v) => !v)}
          className="btn-primary !py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          {showAddAlumni ? 'Close Form' : 'Register Alumni Mentor'}
        </button>
      </div>

      {/* Add Alumni Form */}
      {showAddAlumni && (
        <form onSubmit={handleAddAlumni} className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Add Alumni Mentor Profile
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input
              type="text"
              required
              value={alumniForm.fullName}
              onChange={(e) => setAlumniForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Full Name *"
              className="input-field"
            />
            <input
              type="email"
              required
              value={alumniForm.email}
              onChange={(e) => setAlumniForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="Email Address *"
              className="input-field"
            />
            <input
              type="number"
              required
              value={alumniForm.graduationYear}
              onChange={(e) => setAlumniForm((p) => ({ ...p, graduationYear: e.target.value }))}
              placeholder="Graduation Year *"
              className="input-field"
            />
            <select
              value={alumniForm.department}
              onChange={(e) => setAlumniForm((p) => ({ ...p, department: e.target.value }))}
              className="input-field"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={alumniForm.course}
              onChange={(e) => setAlumniForm((p) => ({ ...p, course: e.target.value }))}
              className="input-field"
            >
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={alumniForm.currentCompany}
              onChange={(e) => setAlumniForm((p) => ({ ...p, currentCompany: e.target.value }))}
              placeholder="Current Company *"
              className="input-field"
            />
            <input
              type="text"
              required
              value={alumniForm.jobTitle}
              onChange={(e) => setAlumniForm((p) => ({ ...p, jobTitle: e.target.value }))}
              placeholder="Job Title *"
              className="input-field"
            />
            <input
              type="text"
              value={alumniForm.location}
              onChange={(e) => setAlumniForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="City / Location"
              className="input-field"
            />
            <input
              type="text"
              value={alumniForm.skills}
              onChange={(e) => setAlumniForm((p) => ({ ...p, skills: e.target.value }))}
              placeholder="Expertise (comma separated)"
              className="input-field"
            />
          </div>
          <textarea
            rows={2}
            value={alumniForm.bio}
            onChange={(e) => setAlumniForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Mentorship focus & career journey..."
            className="input-field"
          />
          <button type="submit" className="btn-primary text-xs">
            Save Alumni Profile
          </button>
        </form>
      )}

      {/* Tab 1: Directory */}
      {tab === 'directory' && (
        <>
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alumni by name, company, role, or skills..."
                className="input-field !py-2 pl-9 text-xs"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="input-field !py-2 text-xs w-56"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {alumni.map((al) => (
              <div key={al._id} className="glass-card-hover flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={al.fullName} size="md" />
                      <div>
                        <h4 className="text-base font-bold text-obsidian-900 dark:text-white">
                          {al.fullName}
                        </h4>
                        <p className="text-xs font-semibold text-crimson-600 dark:text-crimson-400">
                          {al.jobTitle}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Briefcase className="h-3 w-3" /> {al.currentCompany} • Class of {al.graduationYear}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlumni(al._id)}
                      className="text-slate-400 hover:text-crimson-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {al.bio && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {al.bio}
                    </p>
                  )}

                  {al.location && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                      <MapPin className="h-3 w-3" /> {al.location} • {al.department}
                    </p>
                  )}

                  {al.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {al.skills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg bg-crimson-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-crimson-700 dark:text-crimson-300"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setRequestTarget(al)}
                    className="btn-primary flex-1 !py-2 text-xs"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Request Mentorship
                  </button>
                  {al.linkedinUrl && (
                    <a
                      href={al.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary !px-3 !py-2 text-xs"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Tab 2: Mentorship Requests */}
      {tab === 'mentorships' && (
        <div className="glass-card overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4 dark:border-white/10">
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white flex items-center gap-2">
              <Users2 className="h-4.5 w-4.5 text-crimson-500" />
              Student–Alumni Mentorship Connections
            </h3>
          </div>
          {mentorships.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No mentorship requests yet. Pick an alumni mentor to start connecting!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {mentorships.map((req) => (
                <div key={req._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                        {req.student?.fullName} → {req.alumni?.fullName} ({req.alumni?.currentCompany})
                      </p>
                      <span className="rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-[11px] font-bold text-crimson-700 dark:text-crimson-300">
                        {req.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Topic: <strong>{req.topic}</strong>
                      {req.preferredSlot ? ` • Preferred Slot: ${req.preferredSlot}` : ''} • {formatDate(req.createdAt)}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{req.message}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleUpdateMentorship(req._id, 'Accepted')}
                          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="inline h-3.5 w-3.5 mr-1" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateMentorship(req._id, 'Declined')}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          <X className="inline h-3.5 w-3.5 mr-1" /> Decline
                        </button>
                      </>
                    )}
                    {req.status === 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMentorship(req._id, 'Completed')}
                        className="btn-secondary !py-1.5 text-xs"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mentorship Request Modal */}
      {requestTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-obsidian-950/70 backdrop-blur-sm"
            onClick={() => setRequestTarget(null)}
          />
          <form
            onSubmit={handleSendRequest}
            className="relative z-10 w-full max-w-md rounded-2xl border border-rose-200/30 bg-white p-6 shadow-2xl dark:bg-obsidian-900 space-y-4"
          >
            <h3 className="text-lg font-bold text-obsidian-900 dark:text-white">
              Connect with {requestTarget.fullName}
            </h3>
            <p className="text-xs text-slate-500">
              {requestTarget.jobTitle} at {requestTarget.currentCompany}
            </p>
            <select
              required
              value={reqForm.studentId}
              onChange={(e) => setReqForm((p) => ({ ...p, studentId: e.target.value }))}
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
              value={reqForm.topic}
              onChange={(e) => setReqForm((p) => ({ ...p, topic: e.target.value }))}
              className="input-field"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={reqForm.preferredSlot}
              onChange={(e) => setReqForm((p) => ({ ...p, preferredSlot: e.target.value }))}
              placeholder="Preferred Time Slot (e.g. Saturday 4 PM)"
              className="input-field"
            />
            <textarea
              required
              rows={3}
              value={reqForm.message}
              onChange={(e) => setReqForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="What guidance or mentorship would you like?"
              className="input-field"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRequestTarget(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
