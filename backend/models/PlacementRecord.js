const mongoose = require('mongoose');

const placementRecordSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementDrive',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    stage: {
      type: String,
      enum: ['Shortlisted', 'Interview Scheduled', 'Cleared', 'Offered', 'Accepted', 'Rejected'],
      default: 'Interview Scheduled',
    },
    interviewRound: {
      type: String,
      trim: true,
      default: 'Technical Round 1',
    },
    interviewDate: {
      type: Date,
    },
    interviewMode: {
      type: String,
      enum: ['Online', 'On-Campus', 'Hybrid'],
      default: 'On-Campus',
    },
    venueOrLink: {
      type: String,
      trim: true,
      default: '',
    },
    offerPackageLPA: {
      type: Number,
      min: 0,
    },
    offerDate: {
      type: Date,
    },
    joiningDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

placementRecordSchema.index({ drive: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('PlacementRecord', placementRecordSchema);
