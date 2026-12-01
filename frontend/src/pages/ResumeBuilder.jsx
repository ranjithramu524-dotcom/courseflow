import React, { useCallback, useEffect, useState } from 'react';
import { FileText, Download, Save, Plus, Trash2, Sparkles, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { studentService } from '../services/studentService';
import { resumeService } from '../services/resumeService';
import { exportResumeToPDF } from '../services/exportService';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import EmptyIllustration from '../assets/EmptyIllustration';

const TEMPLATES = ['Executive Crimson', 'Modern Minimal', 'Classic Academic'];

export default function ResumeBuilder() {
  const toast = useToast();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [configForm, setConfigForm] = useState({
    template: 'Executive Crimson',
    targetRole: '',
    summary: '',
    includeProjects: true,
    includeCertificates: true,
    includeAchievements: true,
  });

  const [expForm, setExpForm] = useState({
    role: '',
    organization: '',
    duration: '',
    highlights: '',
  });

  useEffect(() => {
    const init = async () => {
      try {
        const res = await studentService.getStudents({ limit: 200 });
        const list = res.data || [];
        setStudents(list);
        if (list.length > 0) setSelectedId(list[0]._id);
      } catch (err) {
        toast.error(err.message || 'Unable to load students');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [toast]);

  const loadStudentResume = useCallback(async (id) => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await resumeService.getStudentResume(id);
      setResumeData(data);
      setConfigForm({
        template: data.config?.template || 'Executive Crimson',
        targetRole: data.config?.targetRole || '',
        summary: data.config?.summary || '',
        includeProjects: data.config?.includeProjects !== false,
        includeCertificates: data.config?.includeCertificates !== false,
        includeAchievements: data.config?.includeAchievements !== false,
      });
    } catch (err) {
      toast.error(err.message || 'Failed to load resume data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (selectedId) loadStudentResume(selectedId);
  }, [selectedId, loadStudentResume]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    try {
      const updated = await resumeService.saveConfig(selectedId, configForm);
      setResumeData((prev) => ({ ...prev, config: updated }));
      toast.success('Resume configuration saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleAddExp = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    try {
      const updated = await resumeService.addExperience(selectedId, expForm);
      setResumeData((prev) => ({ ...prev, config: updated }));
      setExpForm({ role: '', organization: '', duration: '', highlights: '' });
      toast.success('Experience added to resume');
    } catch (err) {
      toast.error(err.message || 'Failed to add experience');
    }
  };

  const handleRemoveExp = async (expId) => {
    try {
      const updated = await resumeService.removeExperience(selectedId, expId);
      setResumeData((prev) => ({ ...prev, config: updated }));
      toast.info('Experience removed');
    } catch (err) {
      toast.error(err.message || 'Failed to remove experience');
    }
  };

  const handleDownloadPDF = () => {
    if (!resumeData) return;
    exportResumeToPDF({
      student: resumeData.student,
      portfolio: resumeData.portfolio,
      config: { ...resumeData.config, ...configForm },
      institutionName: settings.institutionName,
    });
    toast.success(`Downloaded PDF resume for ${resumeData.student.fullName}`);
  };

  if (loading && students.length === 0) return <LoadingSpinner label="Loading Resume Builder..." fullHeight />;

  if (students.length === 0) {
    return (
      <div className="glass-card p-6">
        <EmptyIllustration
          title="Register a Student First"
          subtitle="The Resume Builder automatically pulls student academics, skills, projects, and achievements."
          action={
            <button type="button" onClick={() => navigate('/register')} className="btn-primary">
              <UserPlus className="h-4 w-4" /> Register Student
            </button>
          }
        />
      </div>
    );
  }

  const student = resumeData?.student;
  const portfolio = resumeData?.portfolio;
  const config = resumeData?.config;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <FileText className="h-5 w-5 text-crimson-600 dark:text-crimson-400" />
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="input-field max-w-sm"
          >
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.fullName} ({s.studentId} • {s.department})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={!resumeData}
          className="btn-primary"
        >
          <Download className="h-4 w-4" />
          Download PDF Resume
        </button>
      </div>

      {loading || !student ? (
        <LoadingSpinner label="Generating live resume preview..." />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Customization Controls */}
          <div className="space-y-5 xl:col-span-5">
            <form onSubmit={handleSaveConfig} className="glass-card p-6 space-y-4">
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-crimson-500" />
                Resume Style &amp; Summary
              </h3>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Template Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setConfigForm((p) => ({ ...p, template: tpl }))}
                      className={`rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${
                        configForm.template === tpl
                          ? 'border-crimson-600 bg-crimson-500/15 text-crimson-700 dark:text-crimson-300'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Target Job Title / Headline
                </label>
                <input
                  type="text"
                  value={configForm.targetRole}
                  onChange={(e) => setConfigForm((p) => ({ ...p, targetRole: e.target.value }))}
                  placeholder="e.g. Full-Stack Software Engineer"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={configForm.summary}
                  onChange={(e) => setConfigForm((p) => ({ ...p, summary: e.target.value }))}
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
                {[
                  ['includeProjects', 'Projects'],
                  ['includeCertificates', 'Certificates'],
                  ['includeAchievements', 'Achievements'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={configForm[key]}
                      onChange={(e) => setConfigForm((p) => ({ ...p, [key]: e.target.checked }))}
                      className="h-4 w-4 accent-crimson-600"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full !py-2.5 text-xs">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Resume Settings'}
              </button>
            </form>

            {/* Internships / Experience */}
            <div className="glass-card p-6 space-y-4">
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Experience &amp; Internships
              </h3>

              <form onSubmit={handleAddExp} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={expForm.role}
                    onChange={(e) => setExpForm((p) => ({ ...p, role: e.target.value }))}
                    placeholder="Role (e.g. SWE Intern) *"
                    className="input-field"
                  />
                  <input
                    type="text"
                    required
                    value={expForm.organization}
                    onChange={(e) => setExpForm((p) => ({ ...p, organization: e.target.value }))}
                    placeholder="Company / Org *"
                    className="input-field"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={expForm.duration}
                  onChange={(e) => setExpForm((p) => ({ ...p, duration: e.target.value }))}
                  placeholder="Duration (e.g. May 2026 – Aug 2026) *"
                  className="input-field"
                />
                <textarea
                  rows={2}
                  value={expForm.highlights}
                  onChange={(e) => setExpForm((p) => ({ ...p, highlights: e.target.value }))}
                  placeholder="Key contributions and impact..."
                  className="input-field"
                />
                <button type="submit" className="btn-secondary w-full !py-2 text-xs">
                  <Plus className="h-3.5 w-3.5 text-crimson-600" /> Add Experience
                </button>
              </form>

              {config?.experiences?.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  {config.experiences.map((exp) => (
                    <div
                      key={exp._id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 p-3 dark:border-white/10"
                    >
                      <div>
                        <p className="text-xs font-bold">{exp.role} — {exp.organization}</p>
                        <p className="text-[11px] text-slate-400">{exp.duration}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExp(exp._id)}
                        className="text-slate-400 hover:text-crimson-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Live A4 Resume Preview */}
          <div className="xl:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-rose-200/70 bg-white text-slate-900 shadow-2xl">
              {/* Preview Header */}
              <div
                className={
                  configForm.template === 'Executive Crimson'
                    ? 'bg-gradient-to-r from-obsidian-950 via-obsidian-900 to-rose-950 p-7 text-white border-b-4 border-crimson-600'
                    : 'border-b-2 border-crimson-600 p-7 text-obsidian-950'
                }
              >
                <h2 className="text-2xl font-extrabold tracking-tight">{student.fullName}</h2>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    configForm.template === 'Executive Crimson' ? 'text-rose-300' : 'text-crimson-700'
                  }`}
                >
                  {configForm.targetRole || `${student.course} • ${student.department}`}
                </p>
                <p
                  className={`mt-2 text-xs ${
                    configForm.template === 'Executive Crimson' ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {student.email} • {student.mobileNumber} • {student.city}, {student.state}
                </p>
              </div>

              <div className="space-y-5 p-7 text-xs leading-relaxed">
                {configForm.summary && (
                  <section>
                    <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                      Professional Summary
                    </h4>
                    <p className="mt-2 text-slate-700">{configForm.summary}</p>
                  </section>
                )}

                <section>
                  <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                    Education
                  </h4>
                  <div className="mt-2 flex items-start justify-between">
                    <div>
                      <p className="font-bold text-slate-900">
                        {student.course} in {student.department}
                      </p>
                      <p className="text-slate-600">
                        {settings.institutionName} • Reg No: {student.registerNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-800">{student.yearOfStudy}</p>
                      <p className="font-bold text-crimson-700">CGPA: {student.cgpa ?? 7.5}/10</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                    Technical Skills
                  </h4>
                  {portfolio?.skills?.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {portfolio.skills.map((sk) => (
                        <span
                          key={sk._id || sk.name}
                          className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-crimson-800"
                        >
                          {sk.name} ({sk.level})
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 italic text-slate-400">
                      Add technical skills in the student&apos;s Digital Portfolio to display here.
                    </p>
                  )}
                </section>

                {config?.experiences?.length > 0 && (
                  <section>
                    <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                      Experience &amp; Internships
                    </h4>
                    <div className="mt-2 space-y-2.5">
                      {config.experiences.map((exp) => (
                        <div key={exp._id}>
                          <div className="flex justify-between font-bold text-slate-900">
                            <span>
                              {exp.role} — {exp.organization}
                            </span>
                            <span className="text-slate-500 font-normal">{exp.duration}</span>
                          </div>
                          {exp.highlights && <p className="mt-0.5 text-slate-600">{exp.highlights}</p>}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {configForm.includeProjects && portfolio?.projects?.length > 0 && (
                  <section>
                    <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                      Projects
                    </h4>
                    <div className="mt-2 space-y-2">
                      {portfolio.projects.map((p) => (
                        <div key={p._id}>
                          <div className="flex justify-between">
                            <span className="font-bold text-slate-900">{p.title}</span>
                            {p.techStack?.length > 0 && (
                              <span className="font-mono text-[10px] text-crimson-700">
                                {p.techStack.join(', ')}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600">{p.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {configForm.includeCertificates && portfolio?.certificates?.length > 0 && (
                  <section>
                    <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                      Certifications
                    </h4>
                    <ul className="mt-2 list-disc pl-4 space-y-1 text-slate-700">
                      {portfolio.certificates.map((c) => (
                        <li key={c._id}>
                          <strong>{c.title}</strong> — {c.issuer}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {configForm.includeAchievements && portfolio?.achievements?.length > 0 && (
                  <section>
                    <h4 className="border-b border-rose-100 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-crimson-700">
                      Achievements
                    </h4>
                    <ul className="mt-2 list-disc pl-4 space-y-1 text-slate-700">
                      {portfolio.achievements.map((a) => (
                        <li key={a._id}>
                          <strong>{a.title}</strong> ({a.category})
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
