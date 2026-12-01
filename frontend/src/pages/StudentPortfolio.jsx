import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Share2,
  ExternalLink,
  Plus,
  Trash2,
  Code2,
  FolderKanban,
  Award,
  Trophy,
  Globe,
  Github,
  Linkedin,
  Save,
  Printer,
  Mail,
  Sparkles,
} from 'lucide-react';
import { portfolioService } from '../services/portfolioService';
import { formatDate } from '../services/constants';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const ACHIEVEMENT_CATEGORIES = ['Academic', 'Hackathon', 'Sports', 'Leadership', 'Research', 'Other'];

export default function StudentPortfolio({ isPublicView = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    headline: '',
    bio: '',
    githubUrl: '',
    linkedinUrl: '',
    websiteUrl: '',
    isPublic: true,
  });

  const [skillForm, setSkillForm] = useState({ name: '', level: 'Intermediate', category: 'Technical' });
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    techStack: '',
    liveUrl: '',
    repoUrl: '',
    completedAt: '',
  });
  const [certForm, setCertForm] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    credentialId: '',
    credentialUrl: '',
  });
  const [achievementForm, setAchievementForm] = useState({
    title: '',
    category: 'Academic',
    date: '',
    description: '',
  });

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const res = await portfolioService.getByStudent(id);
      setData(res);
      setProfileForm({
        headline: res.portfolio.headline || '',
        bio: res.portfolio.bio || '',
        githubUrl: res.portfolio.githubUrl || '',
        linkedinUrl: res.portfolio.linkedinUrl || '',
        websiteUrl: res.portfolio.websiteUrl || '',
        isPublic: res.portfolio.isPublic !== false,
      });
    } catch (err) {
      toast.error(err.message || 'Unable to load portfolio');
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const shareUrl = `${window.location.origin}/share/portfolio/${data?.student?._id || id}`;

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Shareable portfolio URL copied to clipboard!');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await portfolioService.updateProfile(id, profileForm);
      setData(updated);
      toast.success('Portfolio summary saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    try {
      const updated = await portfolioService.addSkill(id, skillForm);
      setData(updated);
      setSkillForm({ name: '', level: 'Intermediate', category: 'Technical' });
      toast.success('Skill added');
    } catch (err) {
      toast.error(err.message || 'Failed to add skill');
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      const updated = await portfolioService.addProject(id, projectForm);
      setData(updated);
      setProjectForm({ title: '', description: '', techStack: '', liveUrl: '', repoUrl: '', completedAt: '' });
      toast.success('Project added to portfolio');
    } catch (err) {
      toast.error(err.message || 'Failed to add project');
    }
  };

  const handleAddCertificate = async (e) => {
    e.preventDefault();
    try {
      const updated = await portfolioService.addCertificate(id, certForm);
      setData(updated);
      setCertForm({ title: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' });
      toast.success('Certificate added');
    } catch (err) {
      toast.error(err.message || 'Failed to add certificate');
    }
  };

  const handleAddAchievement = async (e) => {
    e.preventDefault();
    try {
      const updated = await portfolioService.addAchievement(id, achievementForm);
      setData(updated);
      setAchievementForm({ title: '', category: 'Academic', date: '', description: '' });
      toast.success('Achievement added');
    } catch (err) {
      toast.error(err.message || 'Failed to add achievement');
    }
  };

  const handleRemoveItem = async (type, itemId) => {
    try {
      const fns = {
        skill: portfolioService.removeSkill,
        project: portfolioService.removeProject,
        certificate: portfolioService.removeCertificate,
        achievement: portfolioService.removeAchievement,
      };
      const updated = await fns[type](id, itemId);
      setData(updated);
      toast.info('Item removed');
    } catch (err) {
      toast.error(err.message || 'Failed to remove item');
    }
  };

  if (loading) return <LoadingSpinner label="Loading digital portfolio..." fullHeight />;
  if (!data?.student) {
    return (
      <div className="glass-card p-10 text-center">
        <p className="font-bold">Student portfolio not found.</p>
      </div>
    );
  }

  const { student, portfolio } = data;

  if (isPublicView && portfolio.isPublic === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-obsidian-950 p-6">
        <div className="glass-card max-w-md p-8 text-center">
          <h2 className="text-xl font-bold text-obsidian-900 dark:text-white">Portfolio is Private</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            This student has set their digital portfolio to private.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={isPublicView ? 'min-h-screen bg-[#fcf7f8] dark:bg-obsidian-950 py-8 px-4 sm:px-8' : 'space-y-6'}>
      <div className={isPublicView ? 'mx-auto max-w-5xl space-y-6' : 'space-y-6'}>
        {/* Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          {isPublicView ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-500/15 px-3 py-1 text-xs font-bold text-crimson-700 dark:text-crimson-300">
                <Sparkles className="h-3.5 w-3.5" /> CAMPUSFLOW Verified Portfolio
              </span>
            </div>
          ) : (
            <button type="button" onClick={() => navigate('/portfolios')} className="btn-secondary !py-2 text-xs">
              <ArrowLeft className="h-4 w-4" />
              Back to Portfolios
            </button>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={handleCopyShareLink} className="btn-secondary !py-2 text-xs">
              <Share2 className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
              Copy Shareable Link
            </button>
            {isPublicView ? (
              <button type="button" onClick={() => window.print()} className="btn-primary !py-2 text-xs">
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/share/portfolio/${student._id}`)}
                className="btn-primary !py-2 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Preview Shareable Page
              </button>
            )}
          </div>
        </div>

        {/* Hero Showcase */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-rose-950 p-6 text-white shadow-xl sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-crimson-600/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar name={student.fullName} src={student.profilePhoto} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-crimson-200">
                    {student.studentId}
                  </span>
                  <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    CGPA {student.cgpa ?? 7.5}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{student.fullName}</h1>
                <p className="mt-1 text-sm font-medium text-crimson-200">
                  {portfolio.headline || `${student.course} in ${student.department} (${student.yearOfStudy})`}
                </p>
                {portfolio.bio && (
                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-300">{portfolio.bio}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <Mail className="h-3.5 w-3.5 text-crimson-300" /> {student.email}
                  </span>
                  {portfolio.githubUrl && (
                    <a
                      href={portfolio.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-white hover:bg-white/20"
                    >
                      <Github className="h-3.5 w-3.5" /> GitHub
                    </a>
                  )}
                  {portfolio.linkedinUrl && (
                    <a
                      href={portfolio.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-white hover:bg-white/20"
                    >
                      <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                    </a>
                  )}
                  {portfolio.websiteUrl && (
                    <a
                      href={portfolio.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-white hover:bg-white/20"
                    >
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile Summary (Management Mode Only) */}
        {!isPublicView && (
          <form onSubmit={handleSaveProfile} className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Portfolio Headline, Bio &amp; Social Links
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.isPublic}
                  onChange={(e) => setProfileForm((p) => ({ ...p, isPublic: e.target.checked }))}
                  className="h-4 w-4 accent-crimson-600"
                />
                Publicly Shareable
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm((p) => ({ ...p, headline: e.target.value }))}
                  placeholder="Professional Headline (e.g. Full-Stack Developer & AI Enthusiast)"
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <textarea
                  rows={2}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Short biography, career goals, and key strengths..."
                  className="input-field"
                />
              </div>
              <input
                type="url"
                value={profileForm.githubUrl}
                onChange={(e) => setProfileForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="GitHub Profile URL (https://github.com/...)"
                className="input-field"
              />
              <input
                type="url"
                value={profileForm.linkedinUrl}
                onChange={(e) => setProfileForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                placeholder="LinkedIn Profile URL (https://linkedin.com/in/...)"
                className="input-field"
              />
              <input
                type="url"
                value={profileForm.websiteUrl}
                onChange={(e) => setProfileForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                placeholder="Personal Website URL (https://...)"
                className="input-field md:col-span-2"
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary !py-2 text-xs">
                <Save className="h-3.5 w-3.5" />
                Save Portfolio Bio
              </button>
            </div>
          </form>
        )}

        {/* Technical Skills */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-crimson-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Technical Skills</h3>
          </div>

          {!isPublicView && (
            <form onSubmit={handleAddSkill} className="flex flex-wrap gap-2.5">
              <input
                type="text"
                value={skillForm.name}
                onChange={(e) => setSkillForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Skill name (e.g. React.js, Python, MongoDB)"
                className="input-field flex-1 min-w-[200px]"
              />
              <select
                value={skillForm.level}
                onChange={(e) => setSkillForm((p) => ({ ...p, level: e.target.value }))}
                className="input-field w-40"
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-primary !py-2 text-xs">
                <Plus className="h-4 w-4" /> Add Skill
              </button>
            </form>
          )}

          {portfolio.skills?.length > 0 ? (
            <div className="flex flex-wrap gap-2.5">
              {portfolio.skills.map((skill) => (
                <div
                  key={skill._id}
                  className="inline-flex items-center gap-2 rounded-xl border border-crimson-500/20 bg-crimson-500/10 px-3.5 py-2 text-xs font-semibold text-obsidian-900 dark:text-white"
                >
                  <span>{skill.name}</span>
                  <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] text-crimson-700 dark:bg-obsidian-900 dark:text-crimson-300">
                    {skill.level}
                  </span>
                  {!isPublicView && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem('skill', skill._id)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No technical skills added yet.</p>
          )}
        </div>

        {/* Projects */}
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-rose-500" />
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Projects Showcase</h3>
          </div>

          {!isPublicView && (
            <form
              onSubmit={handleAddProject}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-obsidian-950/40 md:grid-cols-2"
            >
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Project Title *"
                className="input-field"
              />
              <input
                type="text"
                value={projectForm.techStack}
                onChange={(e) => setProjectForm((p) => ({ ...p, techStack: e.target.value }))}
                placeholder="Tech Stack (comma separated: React, Node, MongoDB)"
                className="input-field"
              />
              <textarea
                required
                rows={2}
                value={projectForm.description}
                onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Project Description *"
                className="input-field md:col-span-2"
              />
              <input
                type="url"
                value={projectForm.liveUrl}
                onChange={(e) => setProjectForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="Live Demo URL (optional)"
                className="input-field"
              />
              <input
                type="url"
                value={projectForm.repoUrl}
                onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))}
                placeholder="GitHub Repo URL (optional)"
                className="input-field"
              />
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" className="btn-primary !py-2 text-xs">
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </div>
            </form>
          )}

          {portfolio.projects?.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {portfolio.projects.map((proj) => (
                <div
                  key={proj._id}
                  className="rounded-2xl border border-slate-200/70 bg-white/60 p-5 dark:border-white/10 dark:bg-obsidian-950/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-obsidian-900 dark:text-white">{proj.title}</h4>
                    {!isPublicView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('project', proj._id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {proj.description}
                  </p>
                  {proj.techStack?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.techStack.map((t, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-700 dark:text-rose-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {(proj.liveUrl || proj.repoUrl) && (
                    <div className="mt-3 flex gap-3 text-xs font-semibold text-crimson-600 dark:text-crimson-400">
                      {proj.liveUrl && (
                        <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="hover:underline">
                          Live Demo ↗
                        </a>
                      )}
                      {proj.repoUrl && (
                        <a href={proj.repoUrl} target="_blank" rel="noreferrer" className="hover:underline">
                          Source Code ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No projects added yet.</p>
          )}
        </div>

        {/* Certificates & Achievements Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Certificates */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-sky-500" />
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Certificates</h3>
            </div>

            {!isPublicView && (
              <form
                onSubmit={handleAddCertificate}
                className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-obsidian-950/40"
              >
                <input
                  type="text"
                  required
                  value={certForm.title}
                  onChange={(e) => setCertForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Certificate Title *"
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={certForm.issuer}
                    onChange={(e) => setCertForm((p) => ({ ...p, issuer: e.target.value }))}
                    placeholder="Issuing Organization *"
                    className="input-field"
                  />
                  <input
                    type="date"
                    value={certForm.issueDate}
                    onChange={(e) => setCertForm((p) => ({ ...p, issueDate: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <input
                  type="text"
                  value={certForm.credentialId}
                  onChange={(e) => setCertForm((p) => ({ ...p, credentialId: e.target.value }))}
                  placeholder="Credential ID (optional)"
                  className="input-field"
                />
                <button type="submit" className="btn-primary w-full !py-2 text-xs">
                  <Plus className="h-4 w-4" /> Add Certificate
                </button>
              </form>
            )}

            <div className="space-y-3">
              {portfolio.certificates?.length > 0 ? (
                portfolio.certificates.map((cert) => (
                  <div
                    key={cert._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 dark:border-white/10"
                  >
                    <div>
                      <p className="text-sm font-bold text-obsidian-900 dark:text-white">{cert.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {cert.issuer} {cert.issueDate ? `• ${formatDate(cert.issueDate)}` : ''}
                      </p>
                      {cert.credentialId && (
                        <p className="mt-0.5 font-mono text-[11px] text-sky-600 dark:text-sky-400">
                          ID: {cert.credentialId}
                        </p>
                      )}
                    </div>
                    {!isPublicView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('certificate', cert._id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No certificates added yet.</p>
              )}
            </div>
          </div>

          {/* Achievements */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Achievements</h3>
            </div>

            {!isPublicView && (
              <form
                onSubmit={handleAddAchievement}
                className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-obsidian-950/40"
              >
                <input
                  type="text"
                  required
                  value={achievementForm.title}
                  onChange={(e) => setAchievementForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Achievement Title *"
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={achievementForm.category}
                    onChange={(e) => setAchievementForm((p) => ({ ...p, category: e.target.value }))}
                    className="input-field"
                  >
                    {ACHIEVEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={achievementForm.date}
                    onChange={(e) => setAchievementForm((p) => ({ ...p, date: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <input
                  type="text"
                  value={achievementForm.description}
                  onChange={(e) => setAchievementForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief description (optional)"
                  className="input-field"
                />
                <button type="submit" className="btn-primary w-full !py-2 text-xs">
                  <Plus className="h-4 w-4" /> Add Achievement
                </button>
              </form>
            )}

            <div className="space-y-3">
              {portfolio.achievements?.length > 0 ? (
                portfolio.achievements.map((ach) => (
                  <div
                    key={ach._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 dark:border-white/10"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-obsidian-900 dark:text-white">{ach.title}</p>
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          {ach.category}
                        </span>
                      </div>
                      {ach.description && (
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{ach.description}</p>
                      )}
                      {ach.date && (
                        <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(ach.date)}</p>
                      )}
                    </div>
                    {!isPublicView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('achievement', ach._id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No achievements added yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
