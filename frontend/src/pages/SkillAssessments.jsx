import React, { useCallback, useEffect, useState } from 'react';
import {
  Terminal,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Plus,
  Trash2,
  Trophy,
  Search,
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';
import { studentService } from '../services/studentService';
import { formatDate } from '../services/constants';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';

export default function SkillAssessments() {
  const toast = useToast();
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const [showCreate, setShowCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [newTest, setNewTest] = useState({
    title: '',
    skillArea: '',
    difficulty: 'Intermediate',
    durationMinutes: 10,
    description: '',
    questionText: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [t, att, st] = await Promise.all([
        assessmentService.getTests(),
        assessmentService.getAttempts(),
        studentService.getStudents({ limit: 200 }),
      ]);
      setTests(t || []);
      setAttempts(att || []);
      const stuList = st.data || [];
      setStudents(stuList);
      if (stuList.length > 0 && !selectedStudentId) {
        setSelectedStudentId(stuList[0]._id);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load skill assessments');
    } finally {
      setLoading(false);
    }
  }, [toast, selectedStudentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitTest = useCallback(async () => {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    try {
      const totalDuration = (activeTest.durationMinutes || 10) * 60;
      const res = await assessmentService.submitAttempt(activeTest._id, {
        studentId: selectedStudentId,
        answers,
        timeTakenSeconds: Math.max(1, totalDuration - secondsLeft),
      });
      setResult(res);
      setActiveTest(null);
      toast.success(
        `Scored ${res.attempt.score}/${res.attempt.totalQuestions} (${res.attempt.percentage}%)`
      );
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  }, [activeTest, answers, secondsLeft, selectedStudentId, submitting, toast, loadData]);

  useEffect(() => {
    if (!activeTest) return undefined;
    if (secondsLeft <= 0) {
      handleSubmitTest();
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [activeTest, secondsLeft, handleSubmitTest]);

  const startTest = (test) => {
    if (!selectedStudentId) {
      toast.error('Please select or register a student before starting a test.');
      return;
    }
    setResult(null);
    setActiveTest(test);
    setAnswers(Array(test.questions.length).fill(-1));
    setSecondsLeft((test.durationMinutes || 10) * 60);
  };

  const handleCreateCustomTest = async (e) => {
    e.preventDefault();
    try {
      await assessmentService.createTest({
        title: newTest.title,
        skillArea: newTest.skillArea,
        difficulty: newTest.difficulty,
        durationMinutes: Number(newTest.durationMinutes),
        description: newTest.description,
        questions: [
          {
            question: newTest.questionText,
            options: [newTest.opt0, newTest.opt1, newTest.opt2, newTest.opt3].filter(Boolean),
            correctIndex: Number(newTest.correctIndex),
            explanation: newTest.explanation,
          },
        ],
      });
      toast.success('Custom technical test created');
      setShowCreate(false);
      setNewTest({
        title: '',
        skillArea: '',
        difficulty: 'Intermediate',
        durationMinutes: 10,
        description: '',
        questionText: '',
        opt0: '',
        opt1: '',
        opt2: '',
        opt3: '',
        correctIndex: 0,
        explanation: '',
      });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create test');
    }
  };

  const handleDeleteTest = async (id) => {
    try {
      await assessmentService.deleteTest(id);
      toast.info('Assessment deleted');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete test');
    }
  };

  if (loading) return <LoadingSpinner label="Loading skill assessments..." fullHeight />;

  const avgPct =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
      : 0;
  const experts = attempts.filter((a) => a.proficiency === 'Expert').length;
  const totalQuestionsBank = tests.reduce((sum, t) => sum + (t.questionCount || t.questions?.length || 0), 0);
  const skillAreas = Array.from(new Set(tests.map((t) => t.skillArea).filter(Boolean))).sort();

  const filteredTests = tests.filter((t) => {
    const matchesArea = areaFilter === 'All' || t.skillArea === areaFilter;
    const matchesDiff = difficultyFilter === 'All' || t.difficulty === difficultyFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title?.toLowerCase().includes(q) ||
      t.skillArea?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q);
    return matchesArea && matchesDiff && matchesSearch;
  });

  const answeredCount = answers.filter((a) => a !== -1).length;

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Technical Tests"
          value={tests.length}
          subtitle={`${totalQuestionsBank} total questions`}
          badge="20 Qs / Test"
          icon={Terminal}
          accent="violet"
        />
        <StatCard title="Total Attempts" value={attempts.length} icon={CheckCircle2} accent="sky" />
        <StatCard title="Average Score" value={`${avgPct}%`} icon={Award} accent="emerald" />
        <StatCard title="Expert Badges" value={experts} icon={Trophy} accent="navy" />
      </div>

      {/* Candidate Selector & Create Test Button */}
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Examinee:
          </span>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="input-field max-w-sm"
          >
            {students.length === 0 ? (
              <option value="">No registered students yet</option>
            ) : (
              students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.studentId})
                </option>
              ))
            )}
          </select>
        </div>

        <button type="button" onClick={() => setShowCreate((v) => !v)} className="btn-secondary text-xs">
          <Plus className="h-4 w-4 text-crimson-600" />
          {showCreate ? 'Close Builder' : 'Create Technical Test'}
        </button>
      </div>

      {/* Custom Test Builder */}
      {showCreate && (
        <form onSubmit={handleCreateCustomTest} className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Create New Technical Skill Test
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <input
              type="text"
              required
              value={newTest.title}
              onChange={(e) => setNewTest((p) => ({ ...p, title: e.target.value }))}
              placeholder="Test Title *"
              className="input-field md:col-span-2"
            />
            <input
              type="text"
              required
              value={newTest.skillArea}
              onChange={(e) => setNewTest((p) => ({ ...p, skillArea: e.target.value }))}
              placeholder="Skill Area (e.g. Node.js) *"
              className="input-field"
            />
            <select
              value={newTest.difficulty}
              onChange={(e) => setNewTest((p) => ({ ...p, difficulty: e.target.value }))}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <input
            type="text"
            value={newTest.description}
            onChange={(e) => setNewTest((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief assessment description..."
            className="input-field"
          />
          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4 space-y-3 dark:border-white/10 dark:bg-obsidian-950/40">
            <input
              type="text"
              required
              value={newTest.questionText}
              onChange={(e) => setNewTest((p) => ({ ...p, questionText: e.target.value }))}
              placeholder="Question 1 Prompt *"
              className="input-field"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={newTest.opt0}
                onChange={(e) => setNewTest((p) => ({ ...p, opt0: e.target.value }))}
                placeholder="Option A *"
                className="input-field"
              />
              <input
                type="text"
                required
                value={newTest.opt1}
                onChange={(e) => setNewTest((p) => ({ ...p, opt1: e.target.value }))}
                placeholder="Option B *"
                className="input-field"
              />
              <input
                type="text"
                value={newTest.opt2}
                onChange={(e) => setNewTest((p) => ({ ...p, opt2: e.target.value }))}
                placeholder="Option C"
                className="input-field"
              />
              <input
                type="text"
                value={newTest.opt3}
                onChange={(e) => setNewTest((p) => ({ ...p, opt3: e.target.value }))}
                placeholder="Option D"
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={newTest.correctIndex}
                onChange={(e) => setNewTest((p) => ({ ...p, correctIndex: Number(e.target.value) }))}
                className="input-field"
              >
                <option value={0}>Correct Answer: Option A</option>
                <option value={1}>Correct Answer: Option B</option>
                <option value={2}>Correct Answer: Option C</option>
                <option value={3}>Correct Answer: Option D</option>
              </select>
              <input
                type="text"
                value={newTest.explanation}
                onChange={(e) => setNewTest((p) => ({ ...p, explanation: e.target.value }))}
                placeholder="Explanation shown after submission"
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary text-xs">
            Publish Assessment
          </button>
        </form>
      )}

      {/* Active Timed Test Runner */}
      {activeTest && (
        <div className="glass-card p-6 space-y-6 border-2 border-crimson-500/40">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-crimson-600 dark:text-crimson-400">
                {activeTest.skillArea} • Live Assessment
              </span>
              <h3 className="text-xl font-extrabold text-obsidian-900 dark:text-white">
                {activeTest.title}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-500/15 px-4 py-2 font-mono text-sm font-bold text-crimson-700 dark:text-crimson-300">
                <Clock className="h-4 w-4" />
                {formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setActiveTest(null)}
                className="btn-secondary !py-2 text-xs"
              >
                Exit
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>
                Answered {answeredCount} of {activeTest.questions.length} questions
              </span>
              <span>
                {Math.round((answeredCount / Math.max(1, activeTest.questions.length)) * 100)}% Complete
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-crimson-600 to-rose-500 transition-all duration-300"
                style={{
                  width: `${Math.round((answeredCount / Math.max(1, activeTest.questions.length)) * 100)}%`,
                }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeTest.questions.map((q, idx) => (
                <a
                  key={q._id || idx}
                  href={`#q-${idx}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold transition ${
                    answers[idx] !== -1
                      ? 'bg-crimson-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-rose-100 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {activeTest.questions.map((q, qIdx) => (
              <div
                id={`q-${qIdx}`}
                key={q._id || qIdx}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-obsidian-950/40"
              >
                <p className="text-sm font-bold text-obsidian-900 dark:text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => prev.map((v, i) => (i === qIdx ? optIdx : v)))
                        }
                        className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                          selected
                            ? 'border-crimson-600 bg-crimson-600 text-white shadow-md'
                            : 'border-slate-200 bg-white hover:border-crimson-400 dark:border-white/10 dark:bg-obsidian-900'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmitTest}
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? 'Grading...' : 'Submit Assessment'}
            </button>
          </div>
        </div>
      )}

      {/* Graded Result Breakdown */}
      {result && (
        <div className="glass-card p-6 space-y-5 border-2 border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-obsidian-900 dark:text-white">
                Assessment Result: {result.attempt.score} / {result.attempt.totalQuestions} ({result.attempt.percentage}%)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Proficiency Rating: <strong className="text-crimson-600">{result.attempt.proficiency}</strong>
              </p>
            </div>
            <button type="button" onClick={() => setResult(null)} className="btn-secondary !py-1.5 text-xs">
              Dismiss
            </button>
          </div>

          <div className="space-y-3">
            {result.breakdown.map((b, i) => (
              <div
                key={i}
                className={`rounded-xl border p-4 ${
                  b.isCorrect
                    ? 'border-emerald-500/25 bg-emerald-500/5'
                    : 'border-red-500/25 bg-red-500/5'
                }`}
              >
                <div className="flex items-start gap-2">
                  {b.isCorrect ? (
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500 mt-0.5" />
                  ) : (
                    <XCircle className="h-4.5 w-4.5 shrink-0 text-red-500 mt-0.5" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-obsidian-900 dark:text-white">{b.question}</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Correct Answer: <strong>{b.options[b.correctIndex]}</strong>
                    </p>
                    {b.explanation && (
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {b.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Assessments Filter & Grid */}
      {!activeTest && (
        <div className="space-y-4">
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 25 assessments (500 questions) by topic or skill..."
                className="input-field !py-2 pl-9 text-xs"
              />
            </div>
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="input-field !py-2 text-xs w-48"
            >
              <option value="All">All Skill Areas</option>
              {skillAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="input-field !py-2 text-xs w-36"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredTests.map((test) => (
            <div key={test._id} className="glass-card-hover flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-crimson-500/15 px-3 py-1 text-[11px] font-bold text-crimson-700 dark:text-crimson-300">
                    {test.skillArea}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">{test.difficulty}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteTest(test._id)}
                      className="text-slate-400 hover:text-crimson-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-obsidian-900 dark:text-white">
                  {test.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {test.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/10">
                <span className="text-xs font-medium text-slate-500">
                  {test.questionCount} Questions • {test.durationMinutes} mins
                </span>
                <button
                  type="button"
                  onClick={() => startTest(test)}
                  className="btn-primary !py-2 !px-4 text-xs"
                >
                  <Play className="h-3.5 w-3.5" /> Start Test
                </button>
              </div>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* Recent Attempts Table */}
      <div className="glass-card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-white/10">
          <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
            Assessment Scoreboard &amp; History ({attempts.length})
          </h3>
        </div>
        {attempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No test attempts recorded yet. Start a technical assessment above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-6 py-3">Assessment</th>
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Proficiency</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {attempts.map((a) => (
                  <tr key={a._id}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={a.student?.fullName} src={a.student?.profilePhoto} size="sm" />
                        <div>
                          <p className="font-semibold text-obsidian-900 dark:text-white">
                            {a.student?.fullName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">{a.student?.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium">{a.test?.title}</td>
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-crimson-600 dark:text-crimson-400">
                      {a.score}/{a.totalQuestions} ({a.percentage}%)
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-xs font-bold text-crimson-700 dark:text-crimson-300">
                        {a.proficiency}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">{formatDate(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
