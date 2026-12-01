import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  Award,
  Code2,
  Trophy,
  Share2,
  ExternalLink,
  UserPlus,
} from 'lucide-react';
import { portfolioService } from '../services/portfolioService';
import { DEPARTMENTS } from '../services/constants';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { CardSkeleton } from '../components/LoadingSpinner';
import EmptyIllustration from '../assets/EmptyIllustration';

export default function PortfoliosDirectory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const navigate = useNavigate();
  const toast = useToast();

  const loadPortfolios = useCallback(async () => {
    setLoading(true);
    try {
      const data = await portfolioService.listAll();
      setItems(data || []);
    } catch (err) {
      toast.error(err.message || 'Unable to load portfolios');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPortfolios();
  }, [loadPortfolios]);

  const handleCopyShareLink = (studentId) => {
    const url = `${window.location.origin}/share/portfolio/${studentId}`;
    navigator.clipboard.writeText(url);
    toast.success('Shareable portfolio link copied to clipboard!');
  };

  const filtered = items.filter(({ student }) => {
    const matchesDept = department === 'All' || student.department === department;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      student.fullName?.toLowerCase().includes(q) ||
      student.studentId?.toLowerCase().includes(q) ||
      student.department?.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  if (loading) return <CardSkeleton count={6} />;

  return (
    <div className="space-y-6">
      <div className="glass-card p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student portfolios..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="input-field md:w-64"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-6">
          <EmptyIllustration
            title="No Student Portfolios Available"
            subtitle="Register a student first to build and share their digital portfolio."
            action={
              <button type="button" onClick={() => navigate('/register')} className="btn-primary">
                <UserPlus className="h-4 w-4" />
                Register Student
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ student, portfolio }) => (
            <div key={student._id} className="glass-card-hover flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar name={student.fullName} src={student.profilePhoto} size="md" />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-obsidian-900 dark:text-white">
                        {student.fullName}
                      </h3>
                      <p className="truncate font-mono text-xs text-crimson-600 dark:text-crimson-400">
                        {student.studentId} • {student.course}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {student.department}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {portfolio.headline || portfolio.bio || 'Digital portfolio ready to customize with projects, skills, and achievements.'}
                </p>

                {portfolio.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {portfolio.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill._id || skill.name}
                        className="rounded-lg bg-crimson-500/10 px-2.5 py-1 text-[11px] font-semibold text-crimson-700 dark:text-crimson-300"
                      >
                        {skill.name}
                      </span>
                    ))}
                    {portfolio.skills.length > 4 && (
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
                        +{portfolio.skills.length - 4}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-4 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-center dark:border-white/5 dark:bg-obsidian-950/40">
                  <div>
                    <Code2 className="mx-auto h-3.5 w-3.5 text-crimson-500" />
                    <p className="mt-1 text-sm font-bold">{portfolio.skills?.length || 0}</p>
                    <p className="text-[10px] text-slate-400">Skills</p>
                  </div>
                  <div>
                    <FolderKanban className="mx-auto h-3.5 w-3.5 text-rose-500" />
                    <p className="mt-1 text-sm font-bold">{portfolio.projects?.length || 0}</p>
                    <p className="text-[10px] text-slate-400">Projects</p>
                  </div>
                  <div>
                    <Award className="mx-auto h-3.5 w-3.5 text-sky-500" />
                    <p className="mt-1 text-sm font-bold">{portfolio.certificates?.length || 0}</p>
                    <p className="text-[10px] text-slate-400">Certs</p>
                  </div>
                  <div>
                    <Trophy className="mx-auto h-3.5 w-3.5 text-amber-500" />
                    <p className="mt-1 text-sm font-bold">{portfolio.achievements?.length || 0}</p>
                    <p className="text-[10px] text-slate-400">Awards</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => navigate(`/portfolio/${student._id}`)}
                  className="btn-primary flex-1 !py-2 text-xs"
                >
                  Manage Portfolio
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyShareLink(student._id)}
                  title="Copy shareable link"
                  className="btn-secondary !px-3 !py-2 text-xs"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/share/portfolio/${student._id}`)}
                  title="Open shareable portfolio"
                  className="btn-secondary !px-3 !py-2 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
