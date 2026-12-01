const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Student = require('../models/Student');

const getSecret = () => process.env.JWT_SECRET || 'campusflow_dev_secret_key_change_in_prod';

const base64UrlEncode = (input) =>
  Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

const base64UrlDecode = (input) => {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(b64, 'base64').toString('utf8');
};

const signToken = (payload, expiresInSeconds = 7 * 24 * 60 * 60) => {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const body = base64UrlEncode(JSON.stringify({ ...payload, exp }));
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${sig}`;
};

const verifyToken = (token) => {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(body));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

const removeUploadedFile = (req) => {
  if (req?.file?.path) {
    fs.unlink(req.file.path, () => {});
  }
};

let adminSeeded = false;
const ensureDefaultAdmin = async () => {
  if (adminSeeded) return;
  const adminEmail = 'admin@campusflow.edu';
  const existing = await User.findOne({ email: adminEmail }).lean();
  if (!existing) {
    await User.create({
      fullName: 'CAMPUSFLOW Admin',
      email: adminEmail,
      passwordHash: User.hashPassword('Admin@123'),
      role: 'admin',
    });
  }
  adminSeeded = true;
};

/**
 * POST /api/auth/register-student
 * Create a student account by collecting full student registration details + password.
 */
const registerStudentAccount = async (req, res, next) => {
  try {
    const body = req.body;
    const password = String(body.password || '');
    const confirmPassword = body.confirmPassword !== undefined ? String(body.confirmPassword) : password;

    if (password.length < 6) {
      removeUploadedFile(req);
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
        errors: { password: 'Password must be at least 6 characters' },
      });
    }

    if (password !== confirmPassword) {
      removeUploadedFile(req);
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
        errors: { confirmPassword: 'Passwords do not match' },
      });
    }

    const normalizedEmail = String(body.email).trim().toLowerCase();
    const normalizedRegNo = String(body.registerNumber).trim().toUpperCase();

    const duplicateErrors = {};
    const [existingUser, existingStudentEmail, existingRegNo] = await Promise.all([
      User.findOne({ email: normalizedEmail }).lean(),
      Student.findOne({ email: normalizedEmail }).lean(),
      Student.findOne({ registerNumber: normalizedRegNo }).lean(),
    ]);

    if (existingUser || existingStudentEmail) {
      duplicateErrors.email = 'An account with this email address already exists';
    }
    if (existingRegNo) {
      duplicateErrors.registerNumber = 'A student with this register number is already registered';
    }

    if (Object.keys(duplicateErrors).length > 0) {
      removeUploadedFile(req);
      return res.status(409).json({
        success: false,
        message: Object.values(duplicateErrors)[0],
        errors: duplicateErrors,
      });
    }

    let studentId = body.studentId ? String(body.studentId).trim().toUpperCase() : '';
    if (!studentId || (await Student.findOne({ studentId }).lean())) {
      studentId = await Student.generateNextStudentId();
    }

    const student = await Student.create({
      studentId,
      fullName: String(body.fullName).trim(),
      profilePhoto: req.file ? `/uploads/${req.file.filename}` : '',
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
      activeBacklogs:
        body.activeBacklogs !== undefined && body.activeBacklogs !== ''
          ? Number(body.activeBacklogs)
          : 0,
      status: 'Active',
    });

    const user = await User.create({
      fullName: student.fullName,
      email: normalizedEmail,
      passwordHash: User.hashPassword(password),
      role: 'student',
      student: student._id,
    });

    const token = signToken({ userId: String(user._id), role: user.role });

    res.status(201).json({
      success: true,
      message: `Welcome ${student.fullName}! Your account (${student.studentId}) is ready.`,
      data: {
        token,
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          student: student._id,
        },
        student,
      },
    });
  } catch (error) {
    removeUploadedFile(req);
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Sign in via email, Student ID, or Register Number + password.
 */
const login = async (req, res, next) => {
  try {
    await ensureDefaultAdmin();
    const { identifier, email, password } = req.body;
    const rawIdentifier = String(identifier || email || '').trim();

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email / Student ID and password are required',
      });
    }

    const lower = rawIdentifier.toLowerCase();
    let user = await User.findOne({ email: lower }).select('+passwordHash');

    // Allow logging in via Student ID or Register Number
    if (!user) {
      const upper = rawIdentifier.toUpperCase();
      const matchedStudent = await Student.findOne({
        $or: [{ studentId: upper }, { registerNumber: upper }],
      }).lean();
      if (matchedStudent) {
        user = await User.findOne({ student: matchedStudent._id }).select('+passwordHash');
      }
    }

    if (!user || !user.verifyPassword(password)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/ID and password.',
      });
    }

    const student = user.student ? await Student.findById(user.student).lean() : null;
    const token = signToken({ userId: String(user._id), role: user.role });

    res.json({
      success: true,
      message: `Signed in as ${user.fullName}`,
      data: {
        token,
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          student: user.student,
        },
        student,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Verify current Bearer token and return authenticated user + student profile.
 */
const getMe = async (req, res, next) => {
  try {
    await ensureDefaultAdmin();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const decoded = verifyToken(token);

    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, message: 'Session expired or invalid' });
    }

    const user = await User.findById(decoded.userId).lean();
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found' });
    }

    const student = user.student ? await Student.findById(user.student).lean() : null;
    res.json({
      success: true,
      data: {
        user,
        student,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudentAccount,
  login,
  getMe,
  verifyToken,
};
