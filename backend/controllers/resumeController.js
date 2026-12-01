const ResumeConfig = require('../models/ResumeConfig');
const Student = require('../models/Student');
const Portfolio = require('../models/Portfolio');

/**
 * GET /api/resumes/:studentId
 * Returns combined Student + Portfolio + ResumeConfig data for resume generation.
 */
const getStudentResumeData = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.studentId).lean();
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const [portfolio, existingConfig] = await Promise.all([
      Portfolio.findOne({ student: student._id }).lean(),
      ResumeConfig.findOne({ student: student._id }),
    ]);

    let config = existingConfig;
    if (!config) {
      config = await ResumeConfig.create({
        student: student._id,
        targetRole: `${student.department} Graduate`,
        summary:
          portfolio?.bio ||
          `Motivated ${student.course} (${student.department}) student with ${student.cgpa ?? 7.5} CGPA, strong problem-solving fundamentals, and hands-on project experience.`,
      });
    }

    res.json({
      success: true,
      data: {
        student,
        portfolio: portfolio || {
          skills: [],
          projects: [],
          certificates: [],
          achievements: [],
        },
        config,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/resumes/:studentId
 * Save customized resume template, summary, section toggles, and experiences.
 */
const saveResumeConfig = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.studentId).lean();
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const { template, targetRole, summary, includeProjects, includeCertificates, includeAchievements } = req.body;

    const config = await ResumeConfig.findOneAndUpdate(
      { student: student._id },
      {
        $set: {
          ...(template ? { template } : {}),
          ...(targetRole !== undefined ? { targetRole: String(targetRole).trim() } : {}),
          ...(summary !== undefined ? { summary: String(summary).trim() } : {}),
          ...(includeProjects !== undefined ? { includeProjects: Boolean(includeProjects) } : {}),
          ...(includeCertificates !== undefined ? { includeCertificates: Boolean(includeCertificates) } : {}),
          ...(includeAchievements !== undefined ? { includeAchievements: Boolean(includeAchievements) } : {}),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, message: 'Resume preferences saved', data: config });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/resumes/:studentId/experiences
 */
const addResumeExperience = async (req, res, next) => {
  try {
    const { role, organization, duration, highlights } = req.body;
    if (!role || !organization || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Role, organization, and duration are required',
      });
    }

    let config = await ResumeConfig.findOne({ student: req.params.studentId });
    if (!config) {
      config = await ResumeConfig.create({ student: req.params.studentId });
    }
    config.experiences.unshift({
      role: String(role).trim(),
      organization: String(organization).trim(),
      duration: String(duration).trim(),
      highlights: highlights ? String(highlights).trim() : '',
    });
    await config.save();

    res.status(201).json({ success: true, message: 'Experience added', data: config });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/resumes/:studentId/experiences/:expId
 */
const removeResumeExperience = async (req, res, next) => {
  try {
    const config = await ResumeConfig.findOne({ student: req.params.studentId });
    if (!config) {
      return res.status(404).json({ success: false, message: 'Resume config not found' });
    }
    config.experiences = config.experiences.filter(
      (exp) => String(exp._id) !== String(req.params.expId)
    );
    await config.save();
    res.json({ success: true, message: 'Experience removed', data: config });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentResumeData,
  saveResumeConfig,
  addResumeExperience,
  removeResumeExperience,
};
