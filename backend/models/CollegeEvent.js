const mongoose = require('mongoose');

const collegeEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Hackathon', 'Workshop', 'Technical Symposium', 'Seminar', 'Cultural', 'Sports'],
      default: 'Workshop',
    },
    eventDate: { type: Date, required: true },
    venue: { type: String, required: true, trim: true },
    organizer: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CollegeEvent', collegeEventSchema);
