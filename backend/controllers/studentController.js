const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Student = require('../models/Student');

const removeLocalPhoto = (photoUrl) => {
  if (!photoUrl || !photoUrl.startsWith('/uploads/')) return;
  const filename = path.basename(photoUrl);
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  fs.unlink(filePath, () => {});
};

const findStudentByIdentifier = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byObjectId = await Student.findById(id);
    if (byObjectId) return byObjectId;
  }
  return Student.findOne({ studentId: String(id).toUpperCase() });
};

const buildFilterQuery = ({ search, department, course, year, gender, status }) => {
  const filter = {};

  if (search && String(search).trim() !== '') {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { fullName: regex },
      { studentId: regex },
      { registerNumber: regex },
      { email: regex },
      { mobileNumber: regex },
      { department: regex },
      { course: regex },
      { city: regex },
    ];
  }

  if (department && department !== 'All') {
    filter.department = department;
  }
  if (course && course !== 'All') {
    filter.course = course;
  }
  if (year && year !== 'All') {
    filter.yearOfStudy = year;
  }
  if (gender && gender !== 'All') {
    filter.gender = gender;
  }
  if (status && status !== 'All') {
    filter.status = status;
  }

  return filter;
};

/**
 * GET /api/students/next-id
 * Generate next sequential Student ID preview.
 */
const getNextStudentId = async (_req, res, next) => {
  try {
    const studentId = await Student.generateNextStudentId();
    res.json({ success: true, studentId });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/students
 * Register a new student.
 */
const createStudent = async (req, res, next) => {
  try {
    const body = req.body;
    const normalizedEmail = String(body.email).trim().toLowerCase();
    const normalizedRegNo = String(body.registerNumber).trim().toUpperCase();

    const duplicateErrors = {};
    const existingEmail = await Student.findOne({ email: normalizedEmail }).lean();
    if (existingEmail) {
      duplicateErrors.email = 'A student with this email address is already registered';
    }

    const existingRegNo = await Student.findOne({ registerNumber: normalizedRegNo }).lean();
    if (existingRegNo) {
      duplicateErrors.registerNumber = 'A student with this register number is already registered';
    }

    if (Object.keys(duplicateErrors).length > 0) {
      if (req.file) removeLocalPhoto(`/uploads/${req.file.filename}`);
      return res.status(409).json({
        success: false,
        message: Object.values(duplicateErrors)[0],
        errors: duplicateErrors,
      });
    }

    let studentId = body.studentId ? String(body.studentId).trim().toUpperCase() : '';
    if (!studentId) {
      studentId = await Student.generateNextStudentId();
    } else {
      const idTaken = await Student.findOne({ studentId }).lean();
      if (idTaken) {
        studentId = await Student.generateNextStudentId();
      }
    }

    const student = await Student.create({
      studentId,
      fullName: String(body.fullName).trim(),
      profilePhoto: req.file ? `/uploads/${req.file.filename}` : body.profilePhoto || '',
      dateOfBirth: new Date(body.dateOfBirth),
      gender: body.gender,
      email: normalizedEmail,
      mobileNumber: String(body.mobileNumber).trim(),
      department: String(body.department).trim(),
      course: String(body.course).trim(),
      yearOfStudy: String(body.yearOfStudy).trim(),
      academicSemester: String(body.academicSemester).trim(),
      registerNumber: normalizedRegNo,
      address: String(body.address).trim(),
      city: String(body.city).trim(),
      state: String(body.state).trim(),
      pincode: String(body.pincode).trim(),
      parentName: String(body.parentName).trim(),
      parentContactNumber: String(body.parentContactNumber).trim(),
      admissionDate: new Date(body.admissionDate),
      cgpa: body.cgpa !== undefined && body.cgpa !== '' ? Number(body.cgpa) : 7.5,
      activeBacklogs: body.activeBacklogs !== undefined && body.activeBacklogs !== '' ? Number(body.activeBacklogs) : 0,
      status: body.status === 'Inactive' ? 'Inactive' : 'Active',
    });

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students
 * Retrieve students with filtering, sorting, and pagination.
 */
const getStudents = async (req, res, next) => {
  try {
    const {
      search = '',
      department = 'All',
      course = 'All',
      year = 'All',
      gender = 'All',
      status = 'All',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = buildFilterQuery({ search, department, course, year, gender, status });

    const allowedSortFields = new Set(['fullName', 'studentId', 'createdAt', 'admissionDate', 'registerNumber']);
    const sortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
    const order = sortOrder === 'asc' ? 1 : -1;

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(500, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (parsedPage - 1) * parsedLimit;

    const [students, total] = await Promise.all([
      Student.find(filter)
        .sort({ [sortField]: order })
        .skip(skip)
        .limit(parsedLimit)
        .lean(),
      Student.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: students,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/search
 * Smart search endpoint across student records.
 */
const searchStudents = async (req, res, next) => {
  try {
    const q = req.query.q ?? req.query.query ?? '';
    const { department = 'All', course = 'All', year = 'All', gender = 'All', status = 'All', limit = 25 } = req.query;

    const filter = buildFilterQuery({ search: q, department, course, year, gender, status });
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));

    const students = await Student.find(filter).sort({ createdAt: -1 }).limit(parsedLimit).lean();

    res.json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/stats
 * Aggregated real-time dashboard and analytics data.
 */
const getStudentStats = async (_req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalStudents,
      activeStudents,
      inactiveStudents,
      recentWeekCount,
      recentMonthCount,
      genderAgg,
      departmentAgg,
      courseAgg,
      yearAgg,
      monthlyAgg,
      recentStudents,
      recentUpdatedStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'Active' }),
      Student.countDocuments({ status: 'Inactive' }),
      Student.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Student.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Student.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }]),
      Student.aggregate([
        {
          $group: {
            _id: '$department',
            count: { $sum: 1 },
            activeCount: {
              $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] },
            },
          },
        },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Student.aggregate([
        { $group: { _id: '$course', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Student.aggregate([
        { $group: { _id: '$yearOfStudy', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Student.aggregate([
        { $match: { createdAt: { $gte: sixMonthsStart } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Student.find().sort({ createdAt: -1 }).limit(6).lean(),
      Student.find().sort({ updatedAt: -1 }).limit(10).lean(),
    ]);

    const genderStats = { Male: 0, Female: 0, Other: 0 };
    for (const item of genderAgg) {
      if (item._id && Object.prototype.hasOwnProperty.call(genderStats, item._id)) {
        genderStats[item._id] = item.count;
      }
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = new Map();
    for (const entry of monthlyAgg) {
      const key = `${entry._id.year}-${entry._id.month}`;
      monthlyMap.set(key, entry.count);
    }

    const monthlyRegistrations = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const key = `${y}-${m}`;
      monthlyRegistrations.push({
        month: key,
        label: `${monthNames[m - 1]} ${String(y).slice(-2)}`,
        count: monthlyMap.get(key) || 0,
      });
    }

    const activityTimeline = recentUpdatedStudents.map((s) => {
      const wasEdited = new Date(s.updatedAt).getTime() - new Date(s.createdAt).getTime() > 5000;
      return {
        _id: s._id,
        studentId: s.studentId,
        fullName: s.fullName,
        department: s.department,
        course: s.course,
        status: s.status,
        profilePhoto: s.profilePhoto,
        action: wasEdited ? 'Profile Updated' : 'New Registration',
        timestamp: wasEdited ? s.updatedAt : s.createdAt,
      };
    });

    res.json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        inactiveStudents,
        recentlyRegisteredCount: recentWeekCount,
        last30DaysCount: recentMonthCount,
        genderStats,
        departmentStats: departmentAgg.map((d) => ({
          department: d._id,
          count: d.count,
          activeCount: d.activeCount,
        })),
        courseStats: courseAgg.map((c) => ({
          course: c._id,
          count: c.count,
        })),
        yearStats: yearAgg.map((y) => ({
          year: y._id,
          count: y.count,
        })),
        monthlyRegistrations,
        recentStudents,
        activityTimeline,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/:id
 * Retrieve a single student by MongoDB _id or studentId.
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await findStudentByIdentifier(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/students/:id
 * Update an existing student record.
 */
const updateStudent = async (req, res, next) => {
  try {
    const student = await findStudentByIdentifier(req.params.id);
    if (!student) {
      if (req.file) removeLocalPhoto(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }

    const body = req.body;
    const normalizedEmail = String(body.email).trim().toLowerCase();
    const normalizedRegNo = String(body.registerNumber).trim().toUpperCase();

    const duplicateErrors = {};
    const existingEmail = await Student.findOne({
      email: normalizedEmail,
      _id: { $ne: student._id },
    }).lean();
    if (existingEmail) {
      duplicateErrors.email = 'Another student is already registered with this email address';
    }

    const existingRegNo = await Student.findOne({
      registerNumber: normalizedRegNo,
      _id: { $ne: student._id },
    }).lean();
    if (existingRegNo) {
      duplicateErrors.registerNumber = 'Another student is already registered with this register number';
    }

    if (Object.keys(duplicateErrors).length > 0) {
      if (req.file) removeLocalPhoto(`/uploads/${req.file.filename}`);
      return res.status(409).json({
        success: false,
        message: Object.values(duplicateErrors)[0],
        errors: duplicateErrors,
      });
    }

    if (req.file) {
      removeLocalPhoto(student.profilePhoto);
      student.profilePhoto = `/uploads/${req.file.filename}`;
    } else if (body.removePhoto === 'true' || body.removePhoto === true) {
      removeLocalPhoto(student.profilePhoto);
      student.profilePhoto = '';
    }

    student.fullName = String(body.fullName).trim();
    student.dateOfBirth = new Date(body.dateOfBirth);
    student.gender = body.gender;
    student.email = normalizedEmail;
    student.mobileNumber = String(body.mobileNumber).trim();
    student.department = String(body.department).trim();
    student.course = String(body.course).trim();
    student.yearOfStudy = String(body.yearOfStudy).trim();
    student.academicSemester = String(body.academicSemester).trim();
    student.registerNumber = normalizedRegNo;
    student.address = String(body.address).trim();
    student.city = String(body.city).trim();
    student.state = String(body.state).trim();
    student.pincode = String(body.pincode).trim();
    student.parentName = String(body.parentName).trim();
    student.parentContactNumber = String(body.parentContactNumber).trim();
    student.admissionDate = new Date(body.admissionDate);
    if (body.cgpa !== undefined && body.cgpa !== '') {
      student.cgpa = Number(body.cgpa);
    }
    if (body.activeBacklogs !== undefined && body.activeBacklogs !== '') {
      student.activeBacklogs = Number(body.activeBacklogs);
    }
    if (body.status && ['Active', 'Inactive'].includes(body.status)) {
      student.status = body.status;
    }

    const updatedStudent = await student.save();
    res.json({
      success: true,
      message: 'Student details updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/students/:id/status
 * Update a student's Active/Inactive status.
 */
const updateStudentStatus = async (req, res, next) => {
  try {
    const student = await findStudentByIdentifier(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }

    const { status } = req.body;
    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Active or Inactive',
      });
    }

    student.status = status;
    await student.save();

    res.json({
      success: true,
      message: `Student marked as ${status}`,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/students/:id
 * Permanently delete a student record.
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await findStudentByIdentifier(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }

    removeLocalPhoto(student.profilePhoto);
    await Student.deleteOne({ _id: student._id });

    res.json({
      success: true,
      message: 'Student record deleted successfully',
      data: { _id: student._id, studentId: student.studentId },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNextStudentId,
  createStudent,
  getStudents,
  searchStudents,
  getStudentStats,
  getStudentById,
  updateStudent,
  updateStudentStatus,
  deleteStudent,
};
