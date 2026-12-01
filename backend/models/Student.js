const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    profilePhoto: {
      type: String,
      default: '',
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: {
        values: ['Male', 'Female', 'Other'],
        message: 'Gender must be Male, Female, or Other',
      },
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^\+?\d{10,15}$/, 'Mobile number must be 10 to 15 digits'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
    },
    yearOfStudy: {
      type: String,
      required: [true, 'Year of study is required'],
      trim: true,
    },
    academicSemester: {
      type: String,
      required: [true, 'Academic semester is required'],
      trim: true,
    },
    registerNumber: {
      type: String,
      required: [true, 'Register number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Register number must be at least 3 characters'],
      maxlength: [30, 'Register number cannot exceed 30 characters'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [80, 'City cannot exceed 80 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [80, 'State cannot exceed 80 characters'],
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [/^[A-Za-z0-9\s-]{4,10}$/, 'Please enter a valid pincode'],
    },
    parentName: {
      type: String,
      required: [true, 'Parent/Guardian name is required'],
      trim: true,
      minlength: [2, 'Parent/Guardian name must be at least 2 characters'],
      maxlength: [100, 'Parent/Guardian name cannot exceed 100 characters'],
    },
    parentContactNumber: {
      type: String,
      required: [true, 'Parent contact number is required'],
      trim: true,
      match: [/^\+?\d{10,15}$/, 'Parent contact number must be 10 to 15 digits'],
    },
    admissionDate: {
      type: Date,
      required: [true, 'Admission date is required'],
    },
    cgpa: {
      type: Number,
      min: [0, 'CGPA cannot be negative'],
      max: [10, 'CGPA cannot exceed 10'],
      default: 7.5,
    },
    activeBacklogs: {
      type: Number,
      min: [0, 'Active backlogs cannot be negative'],
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Status must be Active or Inactive',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

studentSchema.index({ fullName: 'text', studentId: 'text', registerNumber: 'text', email: 'text', department: 'text' });

/**
 * Generate the next sequential Student ID in format STU-YYYY-XXXX.
 */
studentSchema.statics.generateNextStudentId = async function () {
  const year = new Date().getFullYear();
  const prefix = `STU-${year}-`;

  const lastStudent = await this.findOne({ studentId: new RegExp(`^${prefix}\\d+$`) })
    .sort({ studentId: -1 })
    .select('studentId')
    .lean();

  let nextNumber = 1;
  if (lastStudent && lastStudent.studentId) {
    const parts = lastStudent.studentId.split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(parsed)) {
      nextNumber = parsed + 1;
    }
  }

  return `${prefix}${String(nextNumber).padStart(4, '0')}`;
};

module.exports = mongoose.model('Student', studentSchema);
