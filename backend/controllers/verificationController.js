const fs = require('fs');
const path = require('path');
const VerificationDocument = require('../models/VerificationDocument');
const Student = require('../models/Student');

const removeDocumentFile = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/documents/')) return;
  const filename = path.basename(fileUrl);
  const filePath = path.join(__dirname, '..', 'uploads', 'documents', filename);
  fs.unlink(filePath, () => {});
};

/**
 * GET /api/verifications
 */
const getVerifications = async (req, res, next) => {
  try {
    const { status = 'All', documentType = 'All', studentId = '', search = '' } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (documentType && documentType !== 'All') filter.documentType = documentType;
    if (studentId) filter.student = studentId;

    let docs = await VerificationDocument.find(filter)
      .populate('student', 'fullName studentId registerNumber department course email profilePhoto')
      .sort({ createdAt: -1 })
      .lean();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      docs = docs.filter(
        (d) =>
          d.documentTitle?.toLowerCase().includes(q) ||
          d.documentNumber?.toLowerCase().includes(q) ||
          d.documentType?.toLowerCase().includes(q) ||
          d.student?.fullName?.toLowerCase().includes(q) ||
          d.student?.studentId?.toLowerCase().includes(q)
      );
    }

    const [total, pending, approved, rejected] = await Promise.all([
      VerificationDocument.countDocuments(),
      VerificationDocument.countDocuments({ status: 'Pending' }),
      VerificationDocument.countDocuments({ status: 'Approved' }),
      VerificationDocument.countDocuments({ status: 'Rejected' }),
    ]);

    res.json({
      success: true,
      data: docs,
      summary: { total, pending, approved, rejected },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/verifications
 * Upload a certificate or ID proof for verification.
 */
const uploadVerificationDocument = async (req, res, next) => {
  try {
    const { studentId, documentType, documentTitle, documentNumber } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a document file (PDF, JPG, PNG, or WEBP)',
      });
    }

    if (!studentId || !documentType || !documentTitle) {
      removeDocumentFile(`/uploads/documents/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Student, document type, and document title are required',
      });
    }

    const student = await Student.findById(studentId).lean();
    if (!student) {
      removeDocumentFile(`/uploads/documents/${req.file.filename}`);
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const created = await VerificationDocument.create({
      student: student._id,
      documentType,
      documentTitle: String(documentTitle).trim(),
      documentNumber: documentNumber ? String(documentNumber).trim() : '',
      fileUrl: `/uploads/documents/${req.file.filename}`,
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype,
      status: 'Pending',
    });

    const populated = await VerificationDocument.findById(created._id)
      .populate('student', 'fullName studentId registerNumber department course email profilePhoto')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Document submitted for verification',
      data: populated,
    });
  } catch (error) {
    if (req.file) removeDocumentFile(`/uploads/documents/${req.file.filename}`);
    next(error);
  }
};

/**
 * PATCH /api/verifications/:id/review
 * Admin approves or rejects a verification document.
 */
const reviewVerificationDocument = async (req, res, next) => {
  try {
    const { status, remarks = '', reviewedBy = 'Campus Admin' } = req.body;
    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved, Rejected, or Pending',
      });
    }

    const doc = await VerificationDocument.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document record not found' });
    }

    doc.status = status;
    doc.remarks = String(remarks).trim();
    doc.reviewedBy = String(reviewedBy).trim() || 'Campus Admin';
    doc.reviewedAt = new Date();
    await doc.save();

    const populated = await VerificationDocument.findById(doc._id)
      .populate('student', 'fullName studentId registerNumber department course email profilePhoto')
      .lean();

    res.json({
      success: true,
      message: `Document marked as ${status}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/verifications/:id
 */
const deleteVerificationDocument = async (req, res, next) => {
  try {
    const doc = await VerificationDocument.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document record not found' });
    }
    removeDocumentFile(doc.fileUrl);
    await VerificationDocument.deleteOne({ _id: doc._id });

    res.json({ success: true, message: 'Verification document deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVerifications,
  uploadVerificationDocument,
  reviewVerificationDocument,
  deleteVerificationDocument,
};
