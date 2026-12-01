const CourseCatalog = require('../models/CourseCatalog');
const CourseBookmark = require('../models/CourseBookmark');
const Student = require('../models/Student');
const Portfolio = require('../models/Portfolio');
const TestAttempt = require('../models/TestAttempt');

const DEFAULT_COURSES = [
  {
    title: 'Full-Stack React & Node.js Microservices',
    provider: 'CAMPUSFLOW Academy',
    category: 'Web Engineering',
    careerPaths: ['Full-Stack Developer', 'Software Engineer', 'Backend Engineer'],
    skillsCovered: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Docker'],
    interests: ['Web Development', 'Cloud', 'APIs'],
    difficulty: 'Intermediate',
    durationHours: 42,
    description: 'Build scalable full-stack web architectures with React hooks, Express REST services, and MongoDB indexing.',
    url: 'https://developer.mozilla.org/en-US/docs/Learn',
  },
  {
    title: 'Applied Machine Learning & Deep Neural Networks',
    provider: 'AI Research Studio',
    category: 'Artificial Intelligence',
    careerPaths: ['AI / ML Engineer', 'Data Scientist', 'Research Engineer'],
    skillsCovered: ['Python', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Linear Algebra'],
    interests: ['Artificial Intelligence', 'Data Science', 'Research'],
    difficulty: 'Advanced',
    durationHours: 55,
    description: 'Master supervised learning, neural architectures, and production model evaluation pipelines.',
    url: 'https://scikit-learn.org/stable/',
  },
  {
    title: 'Data Analytics, SQL & Business Intelligence',
    provider: 'DataCraft Institute',
    category: 'Data Science',
    careerPaths: ['Data Analyst', 'Data Scientist', 'Product Analyst'],
    skillsCovered: ['SQL', 'Python', 'Pandas', 'Power BI', 'Statistics'],
    interests: ['Data Science', 'Analytics', 'Business'],
    difficulty: 'Beginner',
    durationHours: 28,
    description: 'Transform raw operational datasets into executive dashboards and predictive insights.',
    url: 'https://pandas.pydata.org/docs/',
  },
  {
    title: 'Cloud Architecture & DevOps Automation (AWS + K8s)',
    provider: 'CloudNative Labs',
    category: 'Cloud & DevOps',
    careerPaths: ['Cloud Architect', 'DevOps Engineer', 'Site Reliability Engineer'],
    skillsCovered: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Terraform'],
    interests: ['Cloud', 'Infrastructure', 'Automation'],
    difficulty: 'Intermediate',
    durationHours: 36,
    description: 'Design resilient multi-region deployments using containers, Kubernetes orchestration, and GitHub Actions.',
    url: 'https://kubernetes.io/docs/home/',
  },
  {
    title: 'Ethical Hacking & Application Cybersecurity',
    provider: 'SecOps Guild',
    category: 'Cybersecurity',
    careerPaths: ['Cybersecurity Analyst', 'Security Engineer'],
    skillsCovered: ['Network Security', 'OWASP Top 10', 'Linux', 'Cryptography', 'Penetration Testing'],
    interests: ['Cybersecurity', 'Networking', 'Systems'],
    difficulty: 'Intermediate',
    durationHours: 32,
    description: 'Identify vulnerabilities, secure REST APIs, and conduct threat modeling on modern web applications.',
    url: 'https://owasp.org/www-project-top-ten/',
  },
  {
    title: 'UI/UX Design Systems & Interactive Prototyping',
    provider: 'DesignCraft Studio',
    category: 'Product & Design',
    careerPaths: ['UI/UX Designer', 'Frontend Developer', 'Product Manager'],
    skillsCovered: ['Figma', 'Tailwind CSS', 'Accessibility', 'Design Systems', 'User Research'],
    interests: ['Design', 'Web Development', 'Product'],
    difficulty: 'Beginner',
    durationHours: 24,
    description: 'Craft accessible, high-contrast SaaS interfaces and component libraries from wireframes to code.',
    url: 'https://tailwindcss.com/docs',
  },
  {
    title: 'Data Structures, Algorithms & Interview Mastery',
    provider: 'Competitive Code Hub',
    category: 'Computer Science Core',
    careerPaths: ['Software Engineer', 'Full-Stack Developer', 'Backend Engineer'],
    skillsCovered: ['Data Structures', 'Algorithms', 'Dynamic Programming', 'Java', 'C++', 'Python'],
    interests: ['Competitive Programming', 'Algorithms', 'Placements'],
    difficulty: 'Intermediate',
    durationHours: 48,
    description: 'Prepare for top-tier technical interviews with graphs, trees, dynamic programming, and system design.',
    url: 'https://cp-algorithms.com/',
  },
  {
    title: 'Product Strategy, Agile Leadership & Tech Management',
    provider: 'Venture School',
    category: 'Management',
    careerPaths: ['Product Manager', 'Business Analyst', 'Tech Lead'],
    skillsCovered: ['Product Strategy', 'Agile', 'Roadmapping', 'SQL', 'Analytics'],
    interests: ['Product', 'Business', 'Leadership'],
    difficulty: 'Beginner',
    durationHours: 20,
    description: 'Bridge engineering and business goals with user discovery, KPI metrics, and agile delivery.',
    url: 'https://www.atlassian.com/agile',
  },
];

const ensureDefaultCourses = async () => {
  const count = await CourseCatalog.countDocuments();
  if (count === 0) {
    await CourseCatalog.insertMany(DEFAULT_COURSES);
  }
};

/**
 * GET /api/recommendations/catalog
 */
const getCatalog = async (_req, res, next) => {
  try {
    await ensureDefaultCourses();
    const courses = await CourseCatalog.find().sort({ createdAt: 1 }).lean();
    res.json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/recommendations/catalog
 */
const addCourseToCatalog = async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.title || !body.provider || !body.category) {
      return res.status(400).json({
        success: false,
        message: 'Title, provider, and category are required',
      });
    }
    const toArray = (v) =>
      Array.isArray(v)
        ? v.map((x) => String(x).trim()).filter(Boolean)
        : String(v || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);

    const course = await CourseCatalog.create({
      title: String(body.title).trim(),
      provider: String(body.provider).trim(),
      category: String(body.category).trim(),
      careerPaths: toArray(body.careerPaths),
      skillsCovered: toArray(body.skillsCovered),
      interests: toArray(body.interests),
      difficulty: body.difficulty || 'Intermediate',
      durationHours: Number(body.durationHours) || 20,
      description: body.description ? String(body.description).trim() : '',
      url: body.url ? String(body.url).trim() : '',
    });

    res.status(201).json({ success: true, message: 'Course added to catalog', data: course });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/recommendations/match
 * Compute personalized ranked course recommendations for a student.
 */
const generateRecommendations = async (req, res, next) => {
  try {
    await ensureDefaultCourses();
    const { studentId, careerGoal = '', interests = [], extraSkills = [] } = req.body;

    const courses = await CourseCatalog.find().lean();
    let student = null;
    let portfolio = null;
    let attempts = [];
    let bookmarks = [];

    if (studentId) {
      [student, portfolio, attempts, bookmarks] = await Promise.all([
        Student.findById(studentId).lean(),
        Portfolio.findOne({ student: studentId }).lean(),
        TestAttempt.find({ student: studentId }).populate('test', 'skillArea').lean(),
        CourseBookmark.find({ student: studentId }).lean(),
      ]);
    }

    const studentSkills = new Set([
      ...(portfolio?.skills || []).map((s) => s.name.toLowerCase()),
      ...extraSkills.map((s) => String(s).toLowerCase().trim()).filter(Boolean),
    ]);

    const passedAreas = new Set(
      attempts.filter((a) => a.percentage >= 65).map((a) => a.test?.skillArea?.toLowerCase()).filter(Boolean)
    );

    const interestSet = new Set(interests.map((i) => String(i).toLowerCase().trim()).filter(Boolean));
    const goalLower = String(careerGoal || '').toLowerCase().trim();
    const bookmarkMap = new Map(bookmarks.map((b) => [String(b.course), b]));

    const ranked = courses.map((course) => {
      let score = 35; // baseline relevance
      const reasons = [];

      // Career goal alignment (+35)
      if (goalLower) {
        const goalHit = course.careerPaths.some(
          (cp) => cp.toLowerCase().includes(goalLower) || goalLower.includes(cp.toLowerCase())
        );
        if (goalHit) {
          score += 35;
          reasons.push(`Directly aligned with ${careerGoal}`);
        }
      }

      // Interest alignment (+20)
      const matchedInterests = course.interests.filter((i) => interestSet.has(i.toLowerCase()));
      if (matchedInterests.length > 0) {
        score += Math.min(20, matchedInterests.length * 10);
        reasons.push(`Matches interests: ${matchedInterests.join(', ')}`);
      }

      // Skill overlap & growth opportunities (+15)
      const matchedSkills = course.skillsCovered.filter((sk) =>
        Array.from(studentSkills).some((ss) => sk.toLowerCase().includes(ss) || ss.includes(sk.toLowerCase()))
      );
      const skillsToGain = course.skillsCovered.filter((sk) => !matchedSkills.includes(sk));

      if (matchedSkills.length > 0) {
        score += Math.min(10, matchedSkills.length * 4);
      }

      // Boost if related assessment area needs practice
      const needsPractice = attempts.some(
        (a) =>
          a.percentage < 65 &&
          a.test?.skillArea &&
          (course.category.toLowerCase().includes(a.test.skillArea.toLowerCase()) ||
            course.title.toLowerCase().includes(a.test.skillArea.toLowerCase()))
      );
      if (needsPractice) {
        score += 15;
        reasons.push('Recommended to strengthen assessment score');
      } else if (passedAreas.size > 0 && course.difficulty === 'Advanced') {
        score += 5;
      }

      if (student?.department && course.category.toLowerCase().includes('data') && student.department.toLowerCase().includes('data')) {
        score += 10;
        reasons.push(`Fits ${student.department} curriculum`);
      }

      const matchScore = Math.min(99, Math.max(40, score));
      const bookmark = bookmarkMap.get(String(course._id)) || null;

      return {
        ...course,
        matchScore,
        matchedSkills,
        skillsToGain,
        reasons,
        bookmark,
      };
    });

    ranked.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      data: {
        student,
        detectedSkills: Array.from(studentSkills),
        recommendations: ranked,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/recommendations/bookmarks
 */
const toggleBookmark = async (req, res, next) => {
  try {
    const { studentId, courseId, careerGoal = '', status = 'Saved' } = req.body;
    if (!studentId || !courseId) {
      return res.status(400).json({ success: false, message: 'Student and course are required' });
    }

    const bookmark = await CourseBookmark.findOneAndUpdate(
      { student: studentId, course: courseId },
      { $set: { careerGoal, status }, $setOnInsert: { student: studentId, course: courseId } },
      { new: true, upsert: true }
    );

    res.json({ success: true, message: `Course marked as ${status}`, data: bookmark });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCatalog,
  addCourseToCatalog,
  generateRecommendations,
  toggleBookmark,
};
