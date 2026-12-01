const mongoose = require('mongoose');
const Portfolio = require('../models/Portfolio');
const Student = require('../models/Student');

const resolveStudent = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const byId = await Student.findById(identifier).lean();
    if (byId) return byId;
  }
  return Student.findOne({ studentId: String(identifier).toUpperCase() }).lean();
};

const getOrCreatePortfolio = async (studentObjectId) => {
  let portfolio = await Portfolio.findOne({ student: studentObjectId });
  if (!portfolio) {
    portfolio = await Portfolio.create({ student: studentObjectId });
  }
  return portfolio;
};

/**
 * GET /api/portfolios
 * List all students paired with their portfolio summary.
 */
const listPortfolios = async (_req, res, next) => {
  try {
    const [students, portfolios] = await Promise.all([
      Student.find().sort({ createdAt: -1 }).lean(),
      Portfolio.find().lean(),
    ]);

    const portfolioMap = new Map(portfolios.map((p) => [String(p.student), p]));

    const combined = students.map((student) => {
      const p = portfolioMap.get(String(student._id));
      return {
        student,
        portfolio: p || {
          student: student._id,
          headline: '',
          bio: '',
          isPublic: true,
          skills: [],
          projects: [],
          certificates: [],
          achievements: [],
        },
      };
    });

    res.json({ success: true, data: combined });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/portfolios/student/:studentId
 * Retrieve a student's full digital portfolio (by _id or studentId).
 */
const getStudentPortfolio = async (req, res, next) => {
  try {
    const student = await resolveStudent(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const portfolio = await getOrCreatePortfolio(student._id);
    res.json({
      success: true,
      data: {
        student,
        portfolio,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/portfolios/student/:studentId
 * Update portfolio headline, bio, links, visibility, or skills.
 */
const updatePortfolioProfile = async (req, res, next) => {
  try {
    const student = await resolveStudent(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const portfolio = await getOrCreatePortfolio(student._id);
    const { headline, bio, githubUrl, linkedinUrl, websiteUrl, isPublic } = req.body;

    if (headline !== undefined) portfolio.headline = String(headline).trim();
    if (bio !== undefined) portfolio.bio = String(bio).trim();
    if (githubUrl !== undefined) portfolio.githubUrl = String(githubUrl).trim();
    if (linkedinUrl !== undefined) portfolio.linkedinUrl = String(linkedinUrl).trim();
    if (websiteUrl !== undefined) portfolio.websiteUrl = String(websiteUrl).trim();
    if (isPublic !== undefined) portfolio.isPublic = Boolean(isPublic);

    await portfolio.save();
    res.json({
      success: true,
      message: 'Portfolio profile updated',
      data: { student, portfolio },
    });
  } catch (error) {
    next(error);
  }
};

const addPortfolioItem = (section, validator) => async (req, res, next) => {
  try {
    const student = await resolveStudent(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const { error, item } = validator(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const portfolio = await getOrCreatePortfolio(student._id);
    portfolio[section].unshift(item);
    await portfolio.save();

    res.status(201).json({
      success: true,
      message: `Added to ${section}`,
      data: { student, portfolio },
    });
  } catch (error) {
    next(error);
  }
};

const removePortfolioItem = (section) => async (req, res, next) => {
  try {
    const student = await resolveStudent(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const portfolio = await getOrCreatePortfolio(student._id);
    const before = portfolio[section].length;
    portfolio[section] = portfolio[section].filter(
      (entry) => String(entry._id) !== String(req.params.itemId)
    );

    if (portfolio[section].length === before) {
      return res.status(404).json({ success: false, message: 'Item not found in portfolio' });
    }

    await portfolio.save();
    res.json({
      success: true,
      message: 'Item removed from portfolio',
      data: { student, portfolio },
    });
  } catch (error) {
    next(error);
  }
};

const addSkill = addPortfolioItem('skills', (body) => {
  if (!body.name || !String(body.name).trim()) {
    return { error: 'Skill name is required' };
  }
  return {
    item: {
      name: String(body.name).trim(),
      level: ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(body.level)
        ? body.level
        : 'Intermediate',
      category: body.category ? String(body.category).trim() : 'Technical',
    },
  };
});

const addProject = addPortfolioItem('projects', (body) => {
  if (!body.title || !String(body.title).trim() || !body.description || !String(body.description).trim()) {
    return { error: 'Project title and description are required' };
  }
  const techStack = Array.isArray(body.techStack)
    ? body.techStack.map((t) => String(t).trim()).filter(Boolean)
    : String(body.techStack || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  return {
    item: {
      title: String(body.title).trim(),
      description: String(body.description).trim(),
      techStack,
      liveUrl: body.liveUrl ? String(body.liveUrl).trim() : '',
      repoUrl: body.repoUrl ? String(body.repoUrl).trim() : '',
      completedAt: body.completedAt ? new Date(body.completedAt) : undefined,
    },
  };
});

const addCertificate = addPortfolioItem('certificates', (body) => {
  if (!body.title || !String(body.title).trim() || !body.issuer || !String(body.issuer).trim()) {
    return { error: 'Certificate title and issuer are required' };
  }
  return {
    item: {
      title: String(body.title).trim(),
      issuer: String(body.issuer).trim(),
      issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
      credentialId: body.credentialId ? String(body.credentialId).trim() : '',
      credentialUrl: body.credentialUrl ? String(body.credentialUrl).trim() : '',
    },
  };
});

const addAchievement = addPortfolioItem('achievements', (body) => {
  if (!body.title || !String(body.title).trim()) {
    return { error: 'Achievement title is required' };
  }
  return {
    item: {
      title: String(body.title).trim(),
      category: body.category || 'Academic',
      date: body.date ? new Date(body.date) : undefined,
      description: body.description ? String(body.description).trim() : '',
    },
  };
});

module.exports = {
  listPortfolios,
  getStudentPortfolio,
  updatePortfolioProfile,
  addSkill,
  removeSkill: removePortfolioItem('skills'),
  addProject,
  removeProject: removePortfolioItem('projects'),
  addCertificate,
  removeCertificate: removePortfolioItem('certificates'),
  addAchievement,
  removeAchievement: removePortfolioItem('achievements'),
};
