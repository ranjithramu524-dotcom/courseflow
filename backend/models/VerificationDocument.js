const mongoose = require('mongoose');

const verificationDocumentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    documentType: {
      type: String,
      required: [true, 'Document type is required'],
      enum: [
        'National ID / Aadhaar',
        'College ID Card',
        'Passport / Driving License',
        'Academic Transcript',
        'Degree / Provisional Certificate',
        'Skill / Course Certificate',
        'Transfer Certificate',
        'Other',
      ],
    },
    documentTitle: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
    },
    documentNumber: {
      type: String,
      trim: true,
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'Document file is required'],
    },
    originalFilename: {
      type: String,
      default: '',
    },
    mimeType: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedBy: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VerificationDocument', verificationDocumentSchema);
