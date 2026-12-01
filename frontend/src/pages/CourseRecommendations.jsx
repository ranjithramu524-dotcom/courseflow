import React, { useCallback, useEffect, useState } from 'react';
import {
  Compass,
  Sparkles,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { recommendationService } from '../services/recommendationService';
import { studentService } from '../services/studentService';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CAREER_GOALS = [
  'Software Engineer',
  'Full-Stack Developer',
  'AI / ML Engineer',
  'Data Scientist',
  'Cloud Architect',
  'Cybersecurity Analyst',
  'UI/UX Designer',
  'Product Manager',
];

const INTEREST_TAGS = [
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'Cloud',
  'Cybersecurity',
  'Design',
  'Algorithms',
  'Product',
  'Leadership',
];

export default function CourseRecommendations() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [careerGoal, setCareerGoal] = useState('Full-Stack Developer');
  const [interests, setInterests] = useState(['Web Development', 'Cloud']);
  const [extraSkills, setExtraSkills] = useState('');

  const [recommendations, setRecommendations] = useState([]);
  const [detectedSkills, setDetectedSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);

  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    provider: '',
    category: 'Web Engineering',
    careerPaths: '',
    skillsCovered: '',
    interests: '',
    difficulty: 'Intermediate',
    durationHours: 24,
    description: '',
    url: '',
  });

  const runMatch = useCallback(
    async (sid = selectedStudentId, goal = careerGoal, ints = interests, extra = extraSkills) => {
      setMatching(true);
      try {
        const res = await recommendationService.matchCourses({
          studentId: sid || undefined,
          careerGoal: goal,
          interests: ints,
          extraSkills: extra
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        });
        setRecommendations(res.recommendations || []);
        setDetectedSkills(res.detectedSkills || []);
      } catch (err) {
        toast.error(err.message || 'Failed to compute recommendations');
      } finally {
        setMatching(false);
        setLoading(false);
      }
    },
    [selectedStudentId, careerGoal, interests, extraSkills, toast]
  );

  useEffect(() => {
    const init = async () => {
      try {
        const res = await studentService.getStudents({ limit: 200 });
        const list = res.data || [];
        setStudents(list);
        const firstId = list[0]?._id || '';
        setSelectedStudentId(firstId);
        await runMatch(firstId, 'Full-Stack Developer', ['Web Development', 'Cloud'], '');
      } catch {
        setLoading(false);
      }
    };
    init();
  }, []);

  const toggleInterest = (tag) => {
    setInterests((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const handleBookmark = async (courseId, status) => {
    if (!selectedStudentId) {
      toast.info('Select or register a student first to bookmark courses.');
      return;
    }
    try {
      await recommendationService.toggleBookmark({
        studentId: selectedStudentId,
        courseId,
        careerGoal,
        status,
      });
      toast.success(`Course marked as ${status}`);
      await runMatch();
    } catch (err) {
      toast.error(err.message || 'Failed to update course status');
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      await recommendationService.addCourse(newCourse);
      toast.success('Course added to catalog');
      setShowAddCourse(false);
      setNewCourse({
        title: '',
        provider: '',
        category: 'Web Engineering',
        careerPaths: '',
        skillsCovered: '',
        interests: '',
        difficulty: 'Intermediate',
        durationHours: 24,
        description: '',
        url: '',
      });
      await runMatch();
    } catch (err) {
      toast.error(err.message || 'Failed to add course');
    }
  };

  if (loading) return <LoadingSpinner label="Analyzing skills and career pathways..." fullHeight />;

  return (
    <div className="space-y-6">
      {/* Recommendation Engine Controls */}
      <div className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-crimson-600 dark:text-crimson-400" />
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Personalized Course Recommendation Engine
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Matches student portfolio skills, assessment performance, interests, and target career goal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddCourse((v) => !v)}
            className="btn-secondary !py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-crimson-600" />
            {showAddCourse ? 'Close Form' : 'Add Catalog Course'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Student Profile
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="input-field"
            >
              <option value="">Guest / Custom Skills Only</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.studentId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Career Goal
            </label>
            <select
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="input-field"
            >
              {CAREER_GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Additional Skills (comma separated)
            </label>
            <input
              type="text"
              value={extraSkills}
              onChange={(e) => setExtraSkills(e.target.value)}
              placeholder="e.g. Python, Docker, SQL"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Interests
          </label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_TAGS.map((tag) => {
              const active = interests.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleInterest(tag)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-crimson-600 text-white shadow-sm'
                      : 'bg-rose-50 text-slate-700 hover:bg-rose-100 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-white/10">
          <div className="text-xs text-slate-500">
            Detected Portfolio Skills:{' '}
            <strong className="text-obsidian-900 dark:text-white">
              {detectedSkills.length > 0 ? detectedSkills.join(', ') : 'None detected yet'}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => runMatch()}
            disabled={matching}
            className="btn-primary"
          >
            <Sparkles className="h-4 w-4" />
            {matching ? 'Matching...' : 'Generate Recommendations'}
          </button>
        </div>
      </div>

      {/* Add Course Form */}
      {showAddCourse && (
        <form onSubmit={handleAddCourse} className="glass-card p-6 space-y-4">
          <h4 className="text-base font-bold">Add Course to Catalog</h4>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input
              type="text"
              required
              value={newCourse.title}
              onChange={(e) => setNewCourse((p) => ({ ...p, title: e.target.value }))}
              placeholder="Course Title *"
              className="input-field"
            />
            <input
              type="text"
              required
              value={newCourse.provider}
              onChange={(e) => setNewCourse((p) => ({ ...p, provider: e.target.value }))}
              placeholder="Provider *"
              className="input-field"
            />
            <input
              type="text"
              required
              value={newCourse.category}
              onChange={(e) => setNewCourse((p) => ({ ...p, category: e.target.value }))}
              placeholder="Category *"
              className="input-field"
            />
            <input
              type="text"
              value={newCourse.careerPaths}
              onChange={(e) => setNewCourse((p) => ({ ...p, careerPaths: e.target.value }))}
              placeholder="Career Paths (comma separated)"
              className="input-field"
            />
            <input
              type="text"
              value={newCourse.skillsCovered}
              onChange={(e) => setNewCourse((p) => ({ ...p, skillsCovered: e.target.value }))}
              placeholder="Skills Covered (comma separated)"
              className="input-field"
            />
            <input
              type="text"
              value={newCourse.interests}
              onChange={(e) => setNewCourse((p) => ({ ...p, interests: e.target.value }))}
              placeholder="Interests (comma separated)"
              className="input-field"
            />
          </div>
          <textarea
            rows={2}
            value={newCourse.description}
            onChange={(e) => setNewCourse((p) => ({ ...p, description: e.target.value }))}
            placeholder="Course summary..."
            className="input-field"
          />
          <button type="submit" className="btn-primary text-xs">
            Save Catalog Course
          </button>
        </form>
      )}

      {/* Ranked Course Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {recommendations.map((course) => (
          <div key={course._id} className="glass-card-hover flex flex-col justify-between p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-crimson-600 dark:text-crimson-400">
                    {course.category} • {course.provider}
                  </span>
                  <h4 className="mt-1 text-lg font-extrabold text-obsidian-900 dark:text-white">
                    {course.title}
                  </h4>
                </div>
                <div className="shrink-0 rounded-2xl bg-gradient-to-br from-crimson-600 to-rose-700 px-3 py-1.5 text-center text-white shadow">
                  <p className="text-sm font-extrabold leading-none">{course.matchScore}%</p>
                  <p className="text-[9px] uppercase tracking-wider opacity-85">Match</p>
                </div>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {course.description}
              </p>

              {course.reasons?.length > 0 && (
                <div className="mt-3 space-y-1">
                  {course.reasons.map((r, i) => (
                    <p key={i} className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {r}
                    </p>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-1.5">
                {course.skillsCovered?.map((sk) => {
                  const hasIt = course.matchedSkills?.includes(sk);
                  return (
                    <span
                      key={sk}
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                        hasIt
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-crimson-500/10 text-crimson-700 dark:text-crimson-300'
                      }`}
                    >
                      {sk} {hasIt ? '✓' : '+'}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> {course.durationHours}h • {course.difficulty}
              </span>

              <div className="flex items-center gap-2">
                {course.url && (
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Syllabus
                  </a>
                )}
                <button
                  type="button"
                  onClick={() =>
                    handleBookmark(
                      course._id,
                      course.bookmark?.status === 'In Progress' ? 'Completed' : 'In Progress'
                    )
                  }
                  className="btn-primary !py-1.5 !px-3 text-xs"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {course.bookmark ? course.bookmark.status : 'Start / Save'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
