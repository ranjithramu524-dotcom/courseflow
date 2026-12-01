import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Award,
  Plus,
  Trash2,
  ShieldCheck,
  XCircle,
  TrendingUp,
} from 'lucide-react';
import { placementService } from '../services/placementService';
import { studentService } from '../services/studentService';
import { DEPARTMENTS, YEARS_OF_STUDY, formatDate } from '../services/constants';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { DepartmentBarChart } from '../components/Charts';

const DRIVE_STATUSES = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'];
const RECORD_STAGES = [
  'Shortlisted',
  'Interview Scheduled',
  'Cleared',
  'Offered',
  'Accepted',
  'Rejected',
];

export default function PlacementTracker() {
  const toast = useToast();
  const [tab, setTab] = useState('drives');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState(null);
  const [drives, setDrives] = useState([]);
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedDriveId, setSelectedDriveId] = useState('');
  const [eligibilityData, setEligibilityData] = useState(null);
  const [checkingElig, setCheckingElig] = useState(false);

  const [driveForm, setDriveForm] = useState({
    companyName: '',
    role: '',
    packageLPA: '',
    location: '',
    driveDate: '',
    deadlineDate: '',
    minCgpa: '6.5',
    maxBacklogs: '0',
    eligibleDepartments: [],
    eligibleYears: [],
    description: '',
    status: 'Upcoming',
  });

  const [interviewForm, setInterviewForm] = useState({
    driveId: '',
    studentId: '',
    stage: 'Interview Scheduled',
    interviewRound: 'Technical Round 1',
    interviewDate: '',
    interviewMode: 'On-Campus',
    venueOrLink: '',
    offerPackageLPA: '',
    notes: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, dr, rec, st] = await Promise.all([
        placementService.getOverview(),
        placementService.getDrives(),
        placementService.getRecords(),
        studentService.getStudents({ limit: 200, status: 'Active' }),
      ]);
      setOverview(ov);
      setDrives(dr || []);
      setRecords(rec || []);
      setStudents(st.data || []);
      if (dr?.length > 0 && !selectedDriveId) {
        setSelectedDriveId(dr[0]._id);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load placement data');
    } finally {
      setLoading(false);
    }
  }, [toast, selectedDriveId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCheckEligibility = useCallback(
    async (driveId) => {
      if (!driveId) return;
      setSelectedDriveId(driveId);
      setCheckingElig(true);
      try {
        const res = await placementService.checkEligibility(driveId);
        setEligibilityData(res);
      } catch (err) {
        toast.error(err.message || 'Eligibility check failed');
      } finally {
        setCheckingElig(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    if (tab === 'eligibility' && selectedDriveId) {
      handleCheckEligibility(selectedDriveId);
    }
  }, [tab, selectedDriveId, handleCheckEligibility]);

  const handleToggleMulti = (field, val) => {
    setDriveForm((prev) => {
      const exists = prev[field].includes(val);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== val) : [...prev[field], val],
      };
    });
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    try {
      await placementService.createDrive(driveForm);
      toast.success(`Added ${driveForm.companyName} recruitment drive`);
      setDriveForm({
        companyName: '',
        role: '',
        packageLPA: '',
        location: '',
        driveDate: '',
        deadlineDate: '',
        minCgpa: '6.5',
        maxBacklogs: '0',
        eligibleDepartments: [],
        eligibleYears: [],
        description: '',
        status: 'Upcoming',
      });
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to create drive');
    }
  };

  const handleDeleteDrive = async (id) => {
    try {
      await placementService.deleteDrive(id);
      toast.info('Recruitment drive deleted');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to delete drive');
    }
  };

  const handleSaveInterview = async (e) => {
    e.preventDefault();
    try {
      await placementService.saveRecord(interviewForm);
      toast.success('Interview / placement record saved');
      setInterviewForm({
        driveId: '',
        studentId: '',
        stage: 'Interview Scheduled',
        interviewRound: 'Technical Round 1',
        interviewDate: '',
        interviewMode: 'On-Campus',
        venueOrLink: '',
        offerPackageLPA: '',
        notes: '',
      });
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to save placement record');
    }
  };

  const handleStageUpdate = async (record, nextStage) => {
    try {
      await placementService.updateRecord(record._id, {
        stage: nextStage,
        offerPackageLPA:
          nextStage === 'Offered' || nextStage === 'Accepted'
            ? record.offerPackageLPA || record.drive?.packageLPA
            : record.offerPackageLPA,
        offerDate: nextStage === 'Offered' ? new Date().toISOString() : record.offerDate,
      });
      toast.success(`Updated stage to ${nextStage}`);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to update stage');
    }
  };

  const handleDeleteRecord = async (id) => {
    try {
      await placementService.deleteRecord(id);
      toast.info('Record removed');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to remove record');
    }
  };

  if (loading) return <LoadingSpinner label="Loading placement tracker..." fullHeight />;

  const offers = records.filter((r) => r.stage === 'Offered' || r.stage === 'Accepted');

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Company Drives"
          value={overview?.totalDrives || 0}
          subtitle={`${overview?.upcomingDrives || 0} upcoming / ongoing`}
          icon={Building2}
          accent="violet"
        />
        <StatCard
          title="Interviews Scheduled"
          value={overview?.interviewsScheduled || 0}
          subtitle="Active candidate pipelines"
          icon={CalendarClock}
          accent="sky"
        />
        <StatCard
          title="Offers Extended"
          value={overview?.totalOffers || 0}
          subtitle={`${overview?.acceptedOffers || 0} accepted • ${overview?.placedStudentsCount || 0} students placed`}
          icon={Award}
          accent="emerald"
        />
        <StatCard
          title="Package Insights"
          value={`${overview?.highestPackageLPA || 0} LPA`}
          subtitle={`Avg Package: ${overview?.avgPackageLPA || 0} LPA`}
          icon={TrendingUp}
          accent="navy"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'drives', label: 'Company Drives' },
          { id: 'eligibility', label: 'Student Eligibility Checker' },
          { id: 'interviews', label: 'Interview Schedules' },
          { id: 'offers', label: 'Offers & Placement Stats' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              tab === item.id
                ? 'bg-gradient-to-r from-crimson-600 to-rose-600 text-white shadow-md shadow-crimson-600/25'
                : 'glass-card text-slate-600 hover:text-obsidian-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Company Drives */}
      {tab === 'drives' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form onSubmit={handleCreateDrive} className="glass-card p-6 space-y-4 lg:col-span-1 h-fit">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
              <Briefcase className="h-4.5 w-4.5 text-crimson-500" />
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Add Recruitment Drive</h3>
            </div>
            <input
              type="text"
              required
              value={driveForm.companyName}
              onChange={(e) => setDriveForm((p) => ({ ...p, companyName: e.target.value }))}
              placeholder="Company Name (e.g. Google, TCS)"
              className="input-field"
            />
            <input
              type="text"
              required
              value={driveForm.role}
              onChange={(e) => setDriveForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="Role (e.g. Software Engineer)"
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="0.1"
                required
                value={driveForm.packageLPA}
                onChange={(e) => setDriveForm((p) => ({ ...p, packageLPA: e.target.value }))}
                placeholder="Package (LPA)"
                className="input-field"
              />
              <input
                type="text"
                required
                value={driveForm.location}
                onChange={(e) => setDriveForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Location"
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Drive Date</label>
                <input
                  type="date"
                  required
                  value={driveForm.driveDate}
                  onChange={(e) => setDriveForm((p) => ({ ...p, driveDate: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Deadline</label>
                <input
                  type="date"
                  required
                  value={driveForm.deadlineDate}
                  onChange={(e) => setDriveForm((p) => ({ ...p, deadlineDate: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Min CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={driveForm.minCgpa}
                  onChange={(e) => setDriveForm((p) => ({ ...p, minCgpa: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Max Backlogs</label>
                <input
                  type="number"
                  min="0"
                  value={driveForm.maxBacklogs}
                  onChange={(e) => setDriveForm((p) => ({ ...p, maxBacklogs: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                Eligible Departments (leave unchecked for all)
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {DEPARTMENTS.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => handleToggleMulti('eligibleDepartments', dept)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      driveForm.eligibleDepartments.includes(dept)
                        ? 'bg-crimson-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                Eligible Years (leave unchecked for all)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {YEARS_OF_STUDY.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleToggleMulti('eligibleYears', yr)}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                      driveForm.eligibleYears.includes(yr)
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>
            <select
              value={driveForm.status}
              onChange={(e) => setDriveForm((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              {DRIVE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={driveForm.description}
              onChange={(e) => setDriveForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Recruitment process / notes..."
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Create Drive
            </button>
          </form>

          <div className="space-y-4 lg:col-span-2">
            {drives.length === 0 ? (
              <div className="glass-card p-10 text-center text-sm text-slate-500">
                No recruitment drives created yet. Add one on the left to start tracking placements.
              </div>
            ) : (
              drives.map((drive) => (
                <div key={drive._id} className="glass-card-hover p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-lg font-extrabold text-obsidian-900 dark:text-white">
                          {drive.companyName}
                        </h4>
                        <span className="rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-xs font-bold text-crimson-700 dark:text-crimson-300">
                          {drive.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">
                        {drive.role} • {drive.packageLPA} LPA • {drive.location}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Drive: {formatDate(drive.driveDate)} • Deadline: {formatDate(drive.deadlineDate)} • Min CGPA: {drive.minCgpa} • Max Backlogs: {drive.maxBacklogs}
                      </p>
                      {drive.description && (
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{drive.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDriveId(drive._id);
                          setTab('eligibility');
                        }}
                        className="btn-secondary !py-2 text-xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        Check Eligibility
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDrive(drive._id)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Student Eligibility Checker */}
      {tab === 'eligibility' && (
        <div className="space-y-5">
          <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Automated Eligibility Verification
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compares CGPA, active backlogs, department, and year against company drive criteria
              </p>
            </div>
            <select
              value={selectedDriveId}
              onChange={(e) => handleCheckEligibility(e.target.value)}
              className="input-field w-full sm:w-80"
            >
              <option value="">Select a Recruitment Drive</option>
              {drives.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.companyName} — {d.role} (Min {d.minCgpa} CGPA)
                </option>
              ))}
            </select>
          </div>

          {checkingElig ? (
            <LoadingSpinner label="Evaluating student eligibility..." />
          ) : eligibilityData ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="glass-card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    Eligible Candidates ({eligibilityData.eligibleCount})
                  </h4>
                </div>
                <div className="space-y-3">
                  {eligibilityData.eligible.length === 0 ? (
                    <p className="text-xs text-slate-400">No active students meet all criteria.</p>
                  ) : (
                    eligibilityData.eligible.map(({ student, cgpa, backlogs, placementRecord }) => (
                      <div
                        key={student._id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={student.fullName} src={student.profilePhoto} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-obsidian-900 dark:text-white">
                              {student.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {student.studentId} • {student.department} • {cgpa} CGPA • {backlogs} Backlogs
                            </p>
                          </div>
                        </div>
                        {placementRecord ? (
                          <span className="shrink-0 rounded-full bg-crimson-500/15 px-3 py-1 text-[11px] font-bold text-crimson-700 dark:text-crimson-300">
                            {placementRecord.stage}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setInterviewForm((p) => ({
                                ...p,
                                driveId: eligibilityData.drive._id,
                                studentId: student._id,
                              }));
                              setTab('interviews');
                            }}
                            className="btn-primary shrink-0 !py-1.5 !px-3 text-xs"
                          >
                            Schedule Interview
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="glass-card p-6">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400">
                  <XCircle className="h-4.5 w-4.5" />
                  Ineligible Candidates ({eligibilityData.ineligibleCount})
                </h4>
                <div className="space-y-3">
                  {eligibilityData.ineligible.length === 0 ? (
                    <p className="text-xs text-slate-400">All active students are eligible!</p>
                  ) : (
                    eligibilityData.ineligible.map(({ student, reasons }) => (
                      <div
                        key={student._id}
                        className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar name={student.fullName} src={student.profilePhoto} size="sm" />
                          <div>
                            <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                              {student.fullName}{' '}
                              <span className="font-mono text-xs text-slate-400">({student.studentId})</span>
                            </p>
                            <p className="text-xs text-rose-600 dark:text-rose-300">
                              {reasons.join(' • ')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card p-8 text-center text-sm text-slate-500">
              Select a drive above to check student eligibility.
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Interview Schedules */}
      {tab === 'interviews' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form onSubmit={handleSaveInterview} className="glass-card p-6 space-y-4 h-fit">
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white border-b border-slate-100 pb-3 dark:border-white/10">
              Schedule Interview / Record Stage
            </h3>
            <select
              required
              value={interviewForm.driveId}
              onChange={(e) => setInterviewForm((p) => ({ ...p, driveId: e.target.value }))}
              className="input-field"
            >
              <option value="">Select Company Drive *</option>
              {drives.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.companyName} — {d.role}
                </option>
              ))}
            </select>
            <select
              required
              value={interviewForm.studentId}
              onChange={(e) => setInterviewForm((p) => ({ ...p, studentId: e.target.value }))}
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
              value={interviewForm.stage}
              onChange={(e) => setInterviewForm((p) => ({ ...p, stage: e.target.value }))}
              className="input-field"
            >
              {RECORD_STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={interviewForm.interviewRound}
              onChange={(e) => setInterviewForm((p) => ({ ...p, interviewRound: e.target.value }))}
              placeholder="Round (e.g. Technical Round 1)"
              className="input-field"
            />
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Interview Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={interviewForm.interviewDate}
                onChange={(e) => setInterviewForm((p) => ({ ...p, interviewDate: e.target.value }))}
                className="input-field"
              />
            </div>
            <select
              value={interviewForm.interviewMode}
              onChange={(e) => setInterviewForm((p) => ({ ...p, interviewMode: e.target.value }))}
              className="input-field"
            >
              <option value="On-Campus">On-Campus</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>
            <input
              type="text"
              value={interviewForm.venueOrLink}
              onChange={(e) => setInterviewForm((p) => ({ ...p, venueOrLink: e.target.value }))}
              placeholder="Venue / Meeting Link"
              className="input-field"
            />
            {(interviewForm.stage === 'Offered' || interviewForm.stage === 'Accepted') && (
              <input
                type="number"
                step="0.1"
                value={interviewForm.offerPackageLPA}
                onChange={(e) => setInterviewForm((p) => ({ ...p, offerPackageLPA: e.target.value }))}
                placeholder="Offered Package (LPA)"
                className="input-field"
              />
            )}
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Save Schedule / Stage
            </button>
          </form>

          <div className="glass-card overflow-hidden lg:col-span-2">
            <div className="border-b border-slate-100 px-6 py-4 dark:border-white/10">
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Active Interview Pipeline ({records.length})
              </h3>
            </div>
            {records.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No interviews scheduled yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {records.map((rec) => (
                  <div key={rec._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar name={rec.student?.fullName} src={rec.student?.profilePhoto} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                          {rec.student?.fullName}{' '}
                          <span className="font-mono text-xs text-crimson-500">
                            ({rec.student?.studentId})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {rec.drive?.companyName} • {rec.drive?.role} • {rec.interviewRound} ({rec.interviewMode})
                        </p>
                        {rec.interviewDate && (
                          <p className="mt-0.5 text-[11px] text-rose-600 dark:text-rose-300">
                            Scheduled: {new Date(rec.interviewDate).toLocaleString()} {rec.venueOrLink ? `• ${rec.venueOrLink}` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={rec.stage}
                        onChange={(e) => handleStageUpdate(rec, e.target.value)}
                        className="input-field !py-1.5 text-xs w-44"
                      >
                        {RECORD_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(rec._id)}
                        className="rounded-lg p-2 text-slate-400 hover:text-rose-500"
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
      )}

      {/* Tab 4: Offers & Placement Statistics */}
      {tab === 'offers' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-card p-6">
            <h3 className="mb-1 text-base font-bold text-obsidian-900 dark:text-white">
              Department-wise Placement Offers
            </h3>
            <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
              Offers extended and accepted per department
            </p>
            {overview?.departmentPlacements?.length > 0 ? (
              <div className="h-72">
                <DepartmentBarChart data={overview.departmentPlacements} />
              </div>
            ) : (
              <div className="py-16 text-center text-sm text-slate-400">
                No offer records recorded yet. Mark candidates as &ldquo;Offered&rdquo; or &ldquo;Accepted&rdquo; to populate statistics.
              </div>
            )}
          </div>

          <div className="glass-card p-6">
            <h3 className="mb-4 text-base font-bold text-obsidian-900 dark:text-white">
              Offer Records ({offers.length})
            </h3>
            {offers.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">No offers recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div
                    key={offer._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={offer.student?.fullName} src={offer.student?.profilePhoto} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                          {offer.student?.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {offer.drive?.companyName} • {offer.drive?.role}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {offer.offerPackageLPA || offer.drive?.packageLPA} LPA
                      </p>
                      <span className="text-[11px] font-semibold text-slate-500">{offer.stage}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
