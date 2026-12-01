const mongoose = require('mongoose');

const courseBookmarkSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CourseCatalog',
      required: true,
    },
    careerGoal: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Saved', 'In Progress', 'Completed'],
      default: 'Saved',
    },
  },
  { timestamps: true }
);

courseBookmarkSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('CourseBookmark', courseBookmarkSchema);
