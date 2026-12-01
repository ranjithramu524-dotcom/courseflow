const mongoose = require('mongoose');

const eventCertificateSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollegeEvent',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    role: {
      type: String,
      enum: ['Participant', 'Winner', 'Runner-Up', 'Speaker', 'Coordinator'],
      default: 'Participant',
    },
    certificateCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    remarks: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

eventCertificateSchema.index({ event: 1, student: 1 }, { unique: true });

eventCertificateSchema.statics.generateCertificateCode = async function () {
  const year = new Date().getFullYear();
  const prefix = `CF-CERT-${year}-`;
  const last = await this.findOne({ certificateCode: new RegExp(`^${prefix}\\d+$`) })
    .sort({ certificateCode: -1 })
    .select('certificateCode')
    .lean();

  let num = 1;
  if (last?.certificateCode) {
    const parsed = parseInt(last.certificateCode.split('-').pop(), 10);
    if (!Number.isNaN(parsed)) num = parsed + 1;
  }
  return `${prefix}${String(num).padStart(4, '0')}`;
};

module.exports = mongoose.model('EventCertificate', eventCertificateSchema);
