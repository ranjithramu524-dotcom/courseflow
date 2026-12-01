const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\+?\d{10,15}$/;
const PINCODE_REGEX = /^[A-Za-z0-9\s-]{4,10}$/;

const REQUIRED_FIELDS = [
  ['fullName', 'Full name is required'],
  ['dateOfBirth', 'Date of birth is required'],
  ['gender', 'Gender is required'],
  ['email', 'Email address is required'],
  ['mobileNumber', 'Mobile number is required'],
  ['department', 'Department is required'],
  ['course', 'Course is required'],
  ['yearOfStudy', 'Year of study is required'],
  ['academicSemester', 'Academic semester is required'],
  ['registerNumber', 'Register number is required'],
  ['address', 'Address is required'],
  ['city', 'City is required'],
  ['state', 'State is required'],
  ['pincode', 'Pincode is required'],
  ['parentName', 'Parent/Guardian name is required'],
  ['parentContactNumber', 'Parent contact number is required'],
  ['admissionDate', 'Admission date is required'],
];

const normalizePhone = (value) => String(value || '').replace(/[\s()-]/g, '');

const calculateAge = (dob, referenceDate = new Date()) => {
  let age = referenceDate.getFullYear() - dob.getFullYear();
  const monthDiff = referenceDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
};

/**
 * Validate student payload on create and update.
 * Cleans uploaded file if validation fails.
 */
const validateStudent = (req, res, next) => {
  const errors = {};
  const body = req.body || {};

  for (const [field, message] of REQUIRED_FIELDS) {
    const value = body[field];
    if (value === undefined || value === null || String(value).trim() === '') {
      errors[field] = message;
    }
  }

  if (body.fullName && String(body.fullName).trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters';
  }

  if (body.email && !EMAIL_REGEX.test(String(body.email).trim())) {
    errors.email = 'Please enter a valid email address';
  }

  if (body.mobileNumber) {
    const cleanedMobile = normalizePhone(body.mobileNumber);
    if (!PHONE_REGEX.test(cleanedMobile)) {
      errors.mobileNumber = 'Mobile number must contain 10 to 15 digits';
    } else {
      req.body.mobileNumber = cleanedMobile;
    }
  }

  if (body.parentContactNumber) {
    const cleanedParent = normalizePhone(body.parentContactNumber);
    if (!PHONE_REGEX.test(cleanedParent)) {
      errors.parentContactNumber = 'Parent contact number must contain 10 to 15 digits';
    } else {
      req.body.parentContactNumber = cleanedParent;
    }
  }

  if (body.pincode && !PINCODE_REGEX.test(String(body.pincode).trim())) {
    errors.pincode = 'Please enter a valid pincode (4-10 characters)';
  }

  if (body.gender && !['Male', 'Female', 'Other'].includes(body.gender)) {
    errors.gender = 'Gender must be Male, Female, or Other';
  }

  if (body.status && !['Active', 'Inactive'].includes(body.status)) {
    errors.status = 'Status must be Active or Inactive';
  }

  if (body.registerNumber && String(body.registerNumber).trim().length < 3) {
    errors.registerNumber = 'Register number must be at least 3 characters';
  }

  let parsedDob = null;
  if (body.dateOfBirth) {
    parsedDob = new Date(body.dateOfBirth);
    const now = new Date();
    if (Number.isNaN(parsedDob.getTime())) {
      errors.dateOfBirth = 'Invalid date of birth';
    } else if (parsedDob > now) {
      errors.dateOfBirth = 'Date of birth cannot be in the future';
    } else {
      const age = calculateAge(parsedDob, now);
      if (age < 15 || age > 100) {
        errors.dateOfBirth = 'Student age must be between 15 and 100 years';
      }
    }
  }

  if (body.admissionDate) {
    const parsedAdmission = new Date(body.admissionDate);
    const maxFuture = new Date();
    maxFuture.setDate(maxFuture.getDate() + 30);

    if (Number.isNaN(parsedAdmission.getTime())) {
      errors.admissionDate = 'Invalid admission date';
    } else if (parsedAdmission > maxFuture) {
      errors.admissionDate = 'Admission date cannot be more than 30 days in the future';
    } else if (parsedDob && !Number.isNaN(parsedDob.getTime()) && parsedAdmission <= parsedDob) {
      errors.admissionDate = 'Admission date must be after date of birth';
    }
  }

  if (Object.keys(errors).length > 0) {
    if (req.file && req.file.path) {
      const fs = require('fs');
      fs.unlink(req.file.path, () => {});
    }
    return res.status(400).json({
      success: false,
      message: 'Please fix the validation errors below',
      errors,
    });
  }

  next();
};

module.exports = { validateStudent };
