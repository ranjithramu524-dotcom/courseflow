const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    packageLPA: {
      type: Number,
      required: [true, 'Package (LPA) is required'],
      min: [0, 'Package cannot be negative'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    driveDate: {
      type: Date,
      required: [true, 'Drive date is required'],
    },
    deadlineDate: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    minCgpa: {
      type: Number,
      default: 6.0,
      min: 0,
      max: 10,
    },
    maxBacklogs: {
      type: Number,
      default: 0,
      min: 0,
    },
    eligibleDepartments: [{ type: String, trim: true }],
    eligibleYears: [{ type: String, trim: true }],
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Upcoming',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
