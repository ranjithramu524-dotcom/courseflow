const mongoose = require('mongoose');

const mentorshipRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alumni',
      required: true,
    },
    topic: {
      type: String,
      enum: ['Career Guidance', 'Resume Review', 'Mock Interview', 'Project Mentorship', 'Higher Studies'],
      default: 'Career Guidance',
    },
    message: { type: String, required: true, trim: true },
    preferredSlot: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Completed', 'Declined'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MentorshipRequest', mentorshipRequestSchema);
