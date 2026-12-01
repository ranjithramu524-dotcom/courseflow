const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    highlights: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const resumeConfigSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
    },
    template: {
      type: String,
      enum: ['Executive Crimson', 'Modern Minimal', 'Classic Academic'],
      default: 'Executive Crimson',
    },
    targetRole: { type: String, trim: true, default: 'Software Engineer' },
    summary: { type: String, trim: true, default: '' },
    experiences: [experienceSchema],
    includeProjects: { type: Boolean, default: true },
    includeCertificates: { type: Boolean, default: true },
    includeAchievements: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ResumeConfig', resumeConfigSchema);
