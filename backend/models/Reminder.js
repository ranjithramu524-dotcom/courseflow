const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Exam', 'Fee Payment', 'Assignment', 'Attendance Warning'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    targetType: {
      type: String,
      enum: ['All Students', 'Department', 'Individual Student'],
      default: 'All Students',
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    amountDue: {
      type: Number,
      min: 0,
    },
    attendancePercent: {
      type: Number,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Dismissed'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
