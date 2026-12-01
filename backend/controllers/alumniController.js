const Alumni = require('../models/Alumni');
const MentorshipRequest = require('../models/MentorshipRequest');
const Student = require('../models/Student');

const DEFAULT_ALUMNI = [
  {
    fullName: 'Ananya Deshmukh',
    email: 'ananya.deshmukh@alumni.campusflow.edu',
    graduationYear: 2021,
    department: 'Computer Science',
    course: 'B.Tech',
    currentCompany: 'Microsoft',
    jobTitle: 'Senior Software Engineer',
    industry: 'Cloud & Distributed Systems',
    location: 'Hyderabad',
    skills: ['React.js', 'TypeScript', 'Azure', 'System Design'],
    linkedinUrl: 'https://linkedin.com',
    availableForMentorship: true,
    bio: 'Passionate about mentoring final-year students on full-stack engineering and technical interviews.',
  },
  {
    fullName: 'Karthik Subramanian',
    email: 'karthik.s@alumni.campusflow.edu',
    graduationYear: 2020,
    department: 'Artificial Intelligence & Data Science',
    course: 'M.Tech',
    currentCompany: 'NVIDIA',
    jobTitle: 'Machine Learning Engineer',
    industry: 'Artificial Intelligence',
    location: 'Bengaluru',
    skills: ['Python', 'PyTorch', 'LLMs', 'CUDA'],
    linkedinUrl: 'https://linkedin.com',
    availableForMentorship: true,
    bio: 'Helping students transition into AI research, Kaggle competitions, and ML engineering roles.',
  },
  {
    fullName: 'Sneha Kapoor',
    email: 'sneha.kapoor@alumni.campusflow.edu',
    graduationYear: 2019,
    department: 'Business Administration',
    course: 'MBA',
    currentCompany: 'Deloitte',
    jobTitle: 'Product Strategy Lead',
    industry: 'Consulting & FinTech',
    location: 'Mumbai',
    skills: ['Product Management', 'SQL', 'Financial Modeling', 'Leadership'],
    linkedinUrl: 'https://linkedin.com',
    availableForMentorship: true,
    bio: 'Guides aspiring product managers and business analysts through case studies and resume reviews.',
  },
];

const ensureDefaultAlumni = async () => {
  const count = await Alumni.countDocuments();
  if (count === 0) {
    await Alumni.insertMany(DEFAULT_ALUMNI);
  }
};

/**
 * GET /api/alumni
 */
const getAlumni = async (req, res, next) => {
  try {
    await ensureDefaultAlumni();
    const { department = 'All', mentorship = 'All', search = '' } = req.query;
    const filter = {};
    if (department !== 'All') filter.department = department;
    if (mentorship === 'Available') filter.availableForMentorship = true;

    let list = await Alumni.find(filter).sort({ graduationYear: -1 }).lean();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.fullName?.toLowerCase().includes(q) ||
          a.currentCompany?.toLowerCase().includes(q) ||
          a.jobTitle?.toLowerCase().includes(q) ||
          a.skills?.some((s) => s.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alumni
 */
const createAlumni = async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.fullName || !body.email || !body.graduationYear || !body.department || !body.course || !body.currentCompany || !body.jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, graduation year, department, course, company, and job title are required',
      });
    }

    const skills = Array.isArray(body.skills)
      ? body.skills
      : String(body.skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const alumni = await Alumni.create({
      fullName: String(body.fullName).trim(),
      email: String(body.email).trim().toLowerCase(),
      graduationYear: Number(body.graduationYear),
      department: String(body.department).trim(),
      course: String(body.course).trim(),
      currentCompany: String(body.currentCompany).trim(),
      jobTitle: String(body.jobTitle).trim(),
      industry: body.industry ? String(body.industry).trim() : 'Technology',
      location: body.location ? String(body.location).trim() : '',
      skills,
      linkedinUrl: body.linkedinUrl ? String(body.linkedinUrl).trim() : '',
      availableForMentorship: body.availableForMentorship !== false,
      bio: body.bio ? String(body.bio).trim() : '',
    });

    res.status(201).json({ success: true, message: 'Alumni profile added', data: alumni });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/alumni/:id
 */
const deleteAlumni = async (req, res, next) => {
  try {
    const deleted = await Alumni.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found' });
    }
    await MentorshipRequest.deleteMany({ alumni: deleted._id });
    res.json({ success: true, message: 'Alumni profile deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/alumni/mentorships
 */
const getMentorshipRequests = async (_req, res, next) => {
  try {
    const requests = await MentorshipRequest.find()
      .populate('student', 'fullName studentId department course email profilePhoto')
      .populate('alumni', 'fullName currentCompany jobTitle graduationYear email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alumni/mentorships
 */
const createMentorshipRequest = async (req, res, next) => {
  try {
    const { studentId, alumniId, topic, message, preferredSlot } = req.body;
    if (!studentId || !alumniId || !message) {
      return res.status(400).json({
        success: false,
        message: 'Student, alumni mentor, and message are required',
      });
    }

    const [student, alumni] = await Promise.all([
      Student.findById(studentId).lean(),
      Alumni.findById(alumniId).lean(),
    ]);
    if (!student || !alumni) {
      return res.status(404).json({ success: false, message: 'Student or alumni not found' });
    }

    const request = await MentorshipRequest.create({
      student: student._id,
      alumni: alumni._id,
      topic: topic || 'Career Guidance',
      message: String(message).trim(),
      preferredSlot: preferredSlot ? String(preferredSlot).trim() : '',
    });

    const populated = await MentorshipRequest.findById(request._id)
      .populate('student', 'fullName studentId department course email profilePhoto')
      .populate('alumni', 'fullName currentCompany jobTitle graduationYear email')
      .lean();

    res.status(201).json({
      success: true,
      message: `Mentorship request sent to ${alumni.fullName}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/alumni/mentorships/:id
 */
const updateMentorshipStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Accepted', 'Completed', 'Declined'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid mentorship status' });
    }
    const updated = await MentorshipRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('student', 'fullName studentId department course email profilePhoto')
      .populate('alumni', 'fullName currentCompany jobTitle graduationYear email')
      .lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Mentorship request not found' });
    }
    res.json({ success: true, message: `Mentorship marked as ${status}`, data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAlumni,
  createAlumni,
  deleteAlumni,
  getMentorshipRequests,
  createMentorshipRequest,
  updateMentorshipStatus,
};
