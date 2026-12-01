import React, { useCallback, useEffect, useState } from 'react';
import { Award, Calendar, Download, MapPin, Plus, Trash2, Sparkles } from 'lucide-react';
import { eventService } from '../services/eventService';
import { studentService } from '../services/studentService';
import { exportEventCertificateToPDF } from '../services/exportService';
import { formatDate } from '../services/constants';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';

const EVENT_CATEGORIES = [
  'Hackathon',
  'Workshop',
  'Technical Symposium',
  'Seminar',
  'Cultural',
  'Sports',
];

const CERT_ROLES = ['Participant', 'Winner', 'Runner-Up', 'Speaker', 'Coordinator'];

export default function EventCertificates() {
  const toast = useToast();
  const { settings } = useSettings();

  const [events, setEvents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Hackathon',
    eventDate: '',
    venue: '',
    organizer: '',
    description: '',
  });

  const [issueForm, setIssueForm] = useState({
    eventId: '',
    studentIds: [],
    role: 'Participant',
    remarks: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ev, certs, st] = await Promise.all([
        eventService.getEvents(),
        eventService.getCertificates(),
        studentService.getStudents({ limit: 200 }),
      ]);
      setEvents(ev || []);
      setCertificates(certs || []);
      setStudents(st.data || []);
      if (ev?.length > 0 && !issueForm.eventId) {
        setIssueForm((p) => ({ ...p, eventId: ev[0]._id }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load events & certificates');
    } finally {
      setLoading(false);
    }
  }, [toast, issueForm.eventId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const created = await eventService.createEvent(eventForm);
      toast.success(`Created event "${created.title}"`);
      setEventForm({
        title: '',
        category: 'Hackathon',
        eventDate: '',
        venue: '',
        organizer: '',
        description: '',
      });
      setIssueForm((p) => ({ ...p, eventId: created._id }));
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to create event');
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await eventService.deleteEvent(id);
      toast.info('Event deleted');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to delete event');
    }
  };

  const toggleStudentSelection = (id) => {
    setIssueForm((prev) => ({
      ...prev,
      studentIds: prev.studentIds.includes(id)
        ? prev.studentIds.filter((x) => x !== id)
        : [...prev.studentIds, id],
    }));
  };

  const handleIssueCertificates = async (e) => {
    e.preventDefault();
    if (!issueForm.eventId || issueForm.studentIds.length === 0) {
      toast.error('Please select an event and at least one student.');
      return;
    }
    try {
      const issued = await eventService.issueCertificates(issueForm.eventId, {
        studentIds: issueForm.studentIds,
        role: issueForm.role,
        remarks: issueForm.remarks,
      });
      toast.success(`Issued ${issued.length} event certificate(s)!`);
      setIssueForm((p) => ({ ...p, studentIds: [], remarks: '' }));
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to issue certificates');
    }
  };

  const handleRevoke = async (certId) => {
    try {
      await eventService.revokeCertificate(certId);
      toast.info('Certificate revoked');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to revoke certificate');
    }
  };

  if (loading) return <LoadingSpinner label="Loading college events & certificates..." fullHeight />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Create College Event */}
        <form onSubmit={handleCreateEvent} className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
            <Calendar className="h-4.5 w-4.5 text-crimson-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Create College Event
            </h3>
          </div>
          <input
            type="text"
            required
            value={eventForm.title}
            onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Event Title (e.g. CAMPUSFLOW HackFest 2026) *"
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={eventForm.category}
              onChange={(e) => setEventForm((p) => ({ ...p, category: e.target.value }))}
              className="input-field"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={eventForm.eventDate}
              onChange={(e) => setEventForm((p) => ({ ...p, eventDate: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={eventForm.venue}
              onChange={(e) => setEventForm((p) => ({ ...p, venue: e.target.value }))}
              placeholder="Venue (e.g. Main Auditorium) *"
              className="input-field"
            />
            <input
              type="text"
              required
              value={eventForm.organizer}
              onChange={(e) => setEventForm((p) => ({ ...p, organizer: e.target.value }))}
              placeholder="Organizer (e.g. Dept of CSE) *"
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add Event
          </button>
        </form>

        {/* Generate Certificates */}
        <form onSubmit={handleIssueCertificates} className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
            <Sparkles className="h-4.5 w-4.5 text-crimson-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Generate Event Certificates
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              required
              value={issueForm.eventId}
              onChange={(e) => setIssueForm((p) => ({ ...p, eventId: e.target.value }))}
              className="input-field"
            >
              <option value="">Select Event *</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title} ({formatDate(ev.eventDate)})
                </option>
              ))}
            </select>

            <select
              value={issueForm.role}
              onChange={(e) => setIssueForm((p) => ({ ...p, role: e.target.value }))}
              className="input-field"
            >
              {CERT_ROLES.map((r) => (
                <option key={r} value={r}>
                  Role: {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Select Participating Students ({issueForm.studentIds.length} selected)
            </label>
            <div className="max-h-36 overflow-y-auto rounded-xl border border-rose-200/70 p-2 space-y-1 dark:border-white/10">
              {students.length === 0 ? (
                <p className="p-2 text-xs text-slate-400">No students registered yet.</p>
              ) : (
                students.map((s) => {
                  const checked = issueForm.studentIds.includes(s._id);
                  return (
                    <label
                      key={s._id}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs cursor-pointer transition ${
                        checked ? 'bg-crimson-500/15 font-bold' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStudentSelection(s._id)}
                        className="accent-crimson-600"
                      />
                      <span>
                        {s.fullName} <span className="font-mono text-slate-400">({s.studentId})</span>
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            <Award className="h-4 w-4" /> Issue Downloadable Certificates
          </button>
        </form>
      </div>

      {/* Events List */}
      {events.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {events.map((ev) => (
            <div key={ev._id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-[11px] font-bold text-crimson-700 dark:text-crimson-300">
                  {ev.category}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteEvent(ev._id)}
                  className="text-slate-400 hover:text-crimson-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h4 className="mt-2.5 text-base font-bold text-obsidian-900 dark:text-white">
                {ev.title}
              </h4>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> {ev.venue} • {formatDate(ev.eventDate)}
              </p>
              <p className="mt-2 font-mono text-xs font-semibold text-crimson-600 dark:text-crimson-400">
                {ev.certificateCount || 0} certificates issued
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Issued Certificates */}
      <div className="glass-card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-white/10">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Issued Event Certificates ({certificates.length})
          </h3>
        </div>
        {certificates.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No event certificates issued yet. Create an event and select students above!
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {certificates.map((cert) => (
              <div key={cert._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3.5">
                  <Avatar name={cert.student?.fullName} src={cert.student?.profilePhoto} size="sm" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                        {cert.student?.fullName}
                      </p>
                      <span className="rounded-md bg-crimson-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-crimson-700 dark:text-crimson-300">
                        {cert.certificateCode}
                      </span>
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        {cert.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cert.event?.title} ({cert.event?.category}) • {formatDate(cert.event?.eventDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      exportEventCertificateToPDF(cert, settings.institutionName);
                      toast.success(`Downloaded certificate ${cert.certificateCode}`);
                    }}
                    className="btn-primary !py-2 !px-3.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Certificate PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevoke(cert._id)}
                    className="rounded-lg p-2 text-slate-400 hover:text-crimson-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
