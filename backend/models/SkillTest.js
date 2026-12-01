const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: [(arr) => Array.isArray(arr) && arr.length >= 2, 'At least 2 options required'],
    },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const skillTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    skillArea: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    durationMinutes: { type: Number, default: 10, min: 1 },
    description: { type: String, trim: true, default: '' },
    questions: [questionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('SkillTest', skillTestSchema);
