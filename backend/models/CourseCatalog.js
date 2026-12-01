const mongoose = require('mongoose');

const courseCatalogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    provider: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    careerPaths: [{ type: String, trim: true }],
    skillsCovered: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    durationHours: { type: Number, default: 20, min: 1 },
    description: { type: String, trim: true, default: '' },
    url: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CourseCatalog', courseCatalogSchema);
