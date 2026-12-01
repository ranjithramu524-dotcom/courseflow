const SkillTest = require('../models/SkillTest');
const TestAttempt = require('../models/TestAttempt');
const Student = require('../models/Student');
const { SKILL_TESTS_BANK } = require('../data/skillTestsBank');

let seeded = false;

const ensureDefaultTests = async () => {
  if (seeded) return;

  const existing = await SkillTest.find().select('title questions').lean();
  const existingMap = new Map(existing.map((t) => [t.title, t.questions?.length || 0]));

  const needsSync = SKILL_TESTS_BANK.some((t) => (existingMap.get(t.title) || 0) < t.questions.length);
  if (needsSync) {
    const ops = SKILL_TESTS_BANK.map((test) => ({
      updateOne: {
        filter: { title: test.title },
        update: { $set: test },
        upsert: true,
      },
    }));
    await SkillTest.bulkWrite(ops);
  }

  seeded = true;
};

const computeProficiency = (pct) => {
  if (pct >= 85) return 'Expert';
  if (pct >= 65) return 'Proficient';
  if (pct >= 45) return 'Intermediate';
  return 'Needs Practice';
};

/**
 * GET /api/assessments/tests
 */
const getTests = async (_req, res, next) => {
  try {
    await ensureDefaultTests();
    const tests = await SkillTest.find().sort({ createdAt: 1 }).lean();
    // Omit correctIndex in listing so clients don't leak answers before submission
    const sanitized = tests.map((t) => ({
      ...t,
      questionCount: t.questions.length,
      questions: t.questions.map(({ _id, question, options }) => ({ _id, question, options })),
    }));
    res.json({ success: true, data: sanitized });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/assessments/tests
 */
const createTest = async (req, res, next) => {
  try {
    const { title, skillArea, difficulty, durationMinutes, description, questions } = req.body;
    if (!title || !skillArea || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Title, skill area, and at least one question are required',
      });
    }

    const created = await SkillTest.create({
      title: String(title).trim(),
      skillArea: String(skillArea).trim(),
      difficulty: difficulty || 'Intermediate',
      durationMinutes: Number(durationMinutes) || 10,
      description: description ? String(description).trim() : '',
      questions,
    });

    res.status(201).json({ success: true, message: 'Technical test created', data: created });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/assessments/tests/:id
 */
const deleteTest = async (req, res, next) => {
  try {
    const deleted = await SkillTest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    await TestAttempt.deleteMany({ test: deleted._id });
    res.json({ success: true, message: 'Test deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/assessments/tests/:id/submit
 * Grade student's answers and persist attempt in MongoDB.
 */
const submitTestAttempt = async (req, res, next) => {
  try {
    const { studentId, answers = [], timeTakenSeconds = 0 } = req.body;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student selection is required' });
    }

    const [test, student] = await Promise.all([
      SkillTest.findById(req.params.id).lean(),
      Student.findById(studentId).lean(),
    ]);

    if (!test || !student) {
      return res.status(404).json({ success: false, message: 'Test or student not found' });
    }

    let score = 0;
    const breakdown = test.questions.map((q, idx) => {
      const selected = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        question: q.question,
        options: q.options,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = test.questions.length;
    const percentage = Math.round((score / totalQuestions) * 100);
    const proficiency = computeProficiency(percentage);

    const attempt = await TestAttempt.create({
      test: test._id,
      student: student._id,
      answers,
      score,
      totalQuestions,
      percentage,
      proficiency,
      timeTakenSeconds: Number(timeTakenSeconds) || 0,
    });

    const populated = await TestAttempt.findById(attempt._id)
      .populate('student', 'fullName studentId department course profilePhoto')
      .populate('test', 'title skillArea difficulty')
      .lean();

    res.status(201).json({
      success: true,
      message: `Assessment completed: ${score}/${totalQuestions} (${percentage}%)`,
      data: {
        attempt: populated,
        breakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assessments/attempts
 */
const getAttempts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.studentId) filter.student = req.query.studentId;
    if (req.query.testId) filter.test = req.query.testId;

    const attempts = await TestAttempt.find(filter)
      .populate('student', 'fullName studentId department course profilePhoto')
      .populate('test', 'title skillArea difficulty')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: attempts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTests,
  createTest,
  deleteTest,
  submitTestAttempt,
  getAttempts,
};
