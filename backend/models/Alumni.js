const mongoose = require('mongoose');

const alumniSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    graduationYear: { type: Number, required: true },
    department: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    currentCompany: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    industry: { type: String, trim: true, default: 'Technology' },
    location: { type: String, trim: true, default: '' },
    skills: [{ type: String, trim: true }],
    linkedinUrl: { type: String, trim: true, default: '' },
    availableForMentorship: { type: Boolean, default: true },
    bio: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alumni', alumniSchema);
