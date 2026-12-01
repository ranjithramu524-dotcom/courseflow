const CollegeEvent = require('../models/CollegeEvent');
const EventCertificate = require('../models/EventCertificate');
const Student = require('../models/Student');

/**
 * GET /api/events
 */
const getEvents = async (_req, res, next) => {
  try {
    const [events, certificates] = await Promise.all([
      CollegeEvent.find().sort({ eventDate: -1 }).lean(),
      EventCertificate.find().lean(),
    ]);

    const certCounts = new Map();
    for (const c of certificates) {
      const key = String(c.event);
      certCounts.set(key, (certCounts.get(key) || 0) + 1);
    }

    const data = events.map((ev) => ({
      ...ev,
      certificateCount: certCounts.get(String(ev._id)) || 0,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events
 */
const createEvent = async (req, res, next) => {
  try {
    const { title, category, eventDate, venue, organizer, description } = req.body;
    if (!title || !eventDate || !venue || !organizer) {
      return res.status(400).json({
        success: false,
        message: 'Title, event date, venue, and organizer are required',
      });
    }

    const event = await CollegeEvent.create({
      title: String(title).trim(),
      category: category || 'Workshop',
      eventDate: new Date(eventDate),
      venue: String(venue).trim(),
      organizer: String(organizer).trim(),
      description: description ? String(description).trim() : '',
    });

    res.status(201).json({ success: true, message: 'College event created', data: event });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/events/:id
 */
const deleteEvent = async (req, res, next) => {
  try {
    const deleted = await CollegeEvent.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    await EventCertificate.deleteMany({ event: deleted._id });
    res.json({ success: true, message: 'Event and associated certificates deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/events/certificates
 */
const getCertificates = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.eventId && req.query.eventId !== 'All') filter.event = req.query.eventId;
    if (req.query.studentId) filter.student = req.query.studentId;

    const certs = await EventCertificate.find(filter)
      .populate('student', 'fullName studentId registerNumber department course yearOfStudy profilePhoto')
      .populate('event', 'title category eventDate venue organizer')
      .sort({ issuedAt: -1 })
      .lean();

    res.json({ success: true, data: certs });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events/:eventId/certificates
 * Issue certificate(s) to one or multiple students for an event.
 */
const issueCertificates = async (req, res, next) => {
  try {
    const event = await CollegeEvent.findById(req.params.eventId).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const { studentIds = [], studentId, role = 'Participant', remarks = '' } = req.body;
    const ids = Array.isArray(studentIds) && studentIds.length > 0 ? studentIds : studentId ? [studentId] : [];

    if (ids.length === 0) {
      return res.status(400).json({ success: false, message: 'Select at least one student' });
    }

    const createdCerts = [];
    for (const sid of ids) {
      const student = await Student.findById(sid).lean();
      if (!student) continue;

      const existing = await EventCertificate.findOne({ event: event._id, student: student._id });
      if (existing) {
        existing.role = role;
        existing.remarks = remarks;
        await existing.save();
        createdCerts.push(existing._id);
      } else {
        const certificateCode = await EventCertificate.generateCertificateCode();
        const cert = await EventCertificate.create({
          event: event._id,
          student: student._id,
          role,
          certificateCode,
          remarks,
        });
        createdCerts.push(cert._id);
      }
    }

    const populated = await EventCertificate.find({ _id: { $in: createdCerts } })
      .populate('student', 'fullName studentId registerNumber department course yearOfStudy profilePhoto')
      .populate('event', 'title category eventDate venue organizer')
      .lean();

    res.status(201).json({
      success: true,
      message: `Issued ${populated.length} event certificate(s)`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/events/certificates/:certId
 */
const deleteCertificate = async (req, res, next) => {
  try {
    const deleted = await EventCertificate.findByIdAndDelete(req.params.certId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }
    res.json({ success: true, message: 'Certificate revoked' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  createEvent,
  deleteEvent,
  getCertificates,
  issueCertificates,
  deleteCertificate,
};
