const PlacementDrive = require('../models/PlacementDrive');
const PlacementRecord = require('../models/PlacementRecord');
const Student = require('../models/Student');

/**
 * GET /api/placements/overview
 * Aggregated placement statistics, offers, and department breakdown.
 */
const getPlacementOverview = async (_req, res, next) => {
  try {
    const [drives, records, totalStudents] = await Promise.all([
      PlacementDrive.find().sort({ driveDate: 1 }).lean(),
      PlacementRecord.find().populate('student', 'fullName studentId department course cgpa').populate('drive', 'companyName role packageLPA').lean(),
      Student.countDocuments({ status: 'Active' }),
    ]);

    const upcomingDrives = drives.filter((d) => d.status === 'Upcoming' || d.status === 'Ongoing').length;
    const interviewsScheduled = records.filter((r) => r.stage === 'Interview Scheduled' || r.stage === 'Cleared').length;
    const offers = records.filter((r) => r.stage === 'Offered' || r.stage === 'Accepted');
    const acceptedOffers = records.filter((r) => r.stage === 'Accepted');

    const packages = offers
      .map((o) => Number(o.offerPackageLPA ?? o.drive?.packageLPA ?? 0))
      .filter((p) => p > 0);

    const avgPackageLPA = packages.length
      ? Number((packages.reduce((sum, val) => sum + val, 0) / packages.length).toFixed(2))
      : 0;
    const highestPackageLPA = packages.length ? Math.max(...packages) : 0;

    const deptCounts = new Map();
    const placedStudentIds = new Set();
    for (const offer of offers) {
      if (offer.student?._id) placedStudentIds.add(String(offer.student._id));
      const dept = offer.student?.department || 'Unknown';
      deptCounts.set(dept, (deptCounts.get(dept) || 0) + 1);
    }

    const departmentPlacements = Array.from(deptCounts.entries()).map(([department, count]) => ({
      department,
      count,
    }));

    res.json({
      success: true,
      data: {
        totalDrives: drives.length,
        upcomingDrives,
        interviewsScheduled,
        totalOffers: offers.length,
        acceptedOffers: acceptedOffers.length,
        placedStudentsCount: placedStudentIds.size,
        activeStudentsCount: totalStudents,
        avgPackageLPA,
        highestPackageLPA,
        departmentPlacements,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/placements/drives
 */
const getDrives = async (_req, res, next) => {
  try {
    const drives = await PlacementDrive.find().sort({ driveDate: -1 }).lean();
    res.json({ success: true, data: drives });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/placements/drives
 */
const createDrive = async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.companyName || !body.role || body.packageLPA === undefined || !body.location || !body.driveDate || !body.deadlineDate) {
      return res.status(400).json({
        success: false,
        message: 'Company name, role, package, location, drive date, and deadline are required',
      });
    }

    const drive = await PlacementDrive.create({
      companyName: String(body.companyName).trim(),
      role: String(body.role).trim(),
      packageLPA: Number(body.packageLPA),
      location: String(body.location).trim(),
      driveDate: new Date(body.driveDate),
      deadlineDate: new Date(body.deadlineDate),
      minCgpa: body.minCgpa !== undefined ? Number(body.minCgpa) : 6.0,
      maxBacklogs: body.maxBacklogs !== undefined ? Number(body.maxBacklogs) : 0,
      eligibleDepartments: Array.isArray(body.eligibleDepartments) ? body.eligibleDepartments : [],
      eligibleYears: Array.isArray(body.eligibleYears) ? body.eligibleYears : [],
      description: body.description ? String(body.description).trim() : '',
      status: body.status || 'Upcoming',
    });

    res.status(201).json({ success: true, message: 'Recruitment drive created', data: drive });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/placements/drives/:id
 */
const updateDrive = async (req, res, next) => {
  try {
    const drive = await PlacementDrive.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }
    res.json({ success: true, message: 'Drive updated', data: drive });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/placements/drives/:id
 */
const deleteDrive = async (req, res, next) => {
  try {
    const drive = await PlacementDrive.findByIdAndDelete(req.params.id);
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }
    await PlacementRecord.deleteMany({ drive: drive._id });
    res.json({ success: true, message: 'Drive and associated records deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/placements/drives/:id/eligibility
 * Evaluates eligibility of all active students against a drive's criteria.
 */
const checkDriveEligibility = async (req, res, next) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id).lean();
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    const [students, existingRecords] = await Promise.all([
      Student.find({ status: 'Active' }).sort({ fullName: 1 }).lean(),
      PlacementRecord.find({ drive: drive._id }).lean(),
    ]);

    const recordMap = new Map(existingRecords.map((r) => [String(r.student), r]));

    const eligible = [];
    const ineligible = [];

    for (const student of students) {
      const reasons = [];
      const cgpa = Number(student.cgpa ?? 7.5);
      const backlogs = Number(student.activeBacklogs ?? 0);

      if (cgpa < drive.minCgpa) {
        reasons.push(`CGPA ${cgpa} < required ${drive.minCgpa}`);
      }
      if (backlogs > drive.maxBacklogs) {
        reasons.push(`Backlogs ${backlogs} > allowed ${drive.maxBacklogs}`);
      }
      if (drive.eligibleDepartments?.length > 0 && !drive.eligibleDepartments.includes(student.department)) {
        reasons.push(`Department (${student.department}) not listed`);
      }
      if (drive.eligibleYears?.length > 0 && !drive.eligibleYears.includes(student.yearOfStudy)) {
        reasons.push(`Year (${student.yearOfStudy}) not eligible`);
      }

      const existingRecord = recordMap.get(String(student._id)) || null;
      const entry = {
        student,
        cgpa,
        backlogs,
        eligible: reasons.length === 0,
        reasons,
        placementRecord: existingRecord,
      };

      if (reasons.length === 0) eligible.push(entry);
      else ineligible.push(entry);
    }

    res.json({
      success: true,
      data: {
        drive,
        eligibleCount: eligible.length,
        ineligibleCount: ineligible.length,
        eligible,
        ineligible,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/placements/records
 */
const getPlacementRecords = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.stage && req.query.stage !== 'All') filter.stage = req.query.stage;
    if (req.query.driveId && req.query.driveId !== 'All') filter.drive = req.query.driveId;

    const records = await PlacementRecord.find(filter)
      .populate('student', 'fullName studentId registerNumber department course yearOfStudy email mobileNumber cgpa profilePhoto')
      .populate('drive', 'companyName role packageLPA location driveDate')
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/placements/records
 * Schedule interview or record offer for student + drive.
 */
const createOrUpdatePlacementRecord = async (req, res, next) => {
  try {
    const {
      driveId,
      studentId,
      stage = 'Interview Scheduled',
      interviewRound,
      interviewDate,
      interviewMode,
      venueOrLink,
      offerPackageLPA,
      offerDate,
      joiningDate,
      notes,
    } = req.body;

    if (!driveId || !studentId) {
      return res.status(400).json({ success: false, message: 'Drive and student are required' });
    }

    const [drive, student] = await Promise.all([
      PlacementDrive.findById(driveId),
      Student.findById(studentId),
    ]);

    if (!drive || !student) {
      return res.status(404).json({ success: false, message: 'Drive or student not found' });
    }

    const updateFields = {
      stage,
      interviewRound: interviewRound || 'Technical Round 1',
      interviewMode: interviewMode || 'On-Campus',
      venueOrLink: venueOrLink || '',
      notes: notes || '',
    };

    if (interviewDate) updateFields.interviewDate = new Date(interviewDate);
    if (offerPackageLPA !== undefined && offerPackageLPA !== '') {
      updateFields.offerPackageLPA = Number(offerPackageLPA);
    } else if (stage === 'Offered' || stage === 'Accepted') {
      updateFields.offerPackageLPA = drive.packageLPA;
    }
    if (offerDate) updateFields.offerDate = new Date(offerDate);
    if (joiningDate) updateFields.joiningDate = new Date(joiningDate);

    const record = await PlacementRecord.findOneAndUpdate(
      { drive: driveId, student: studentId },
      { $set: updateFields, $setOnInsert: { drive: driveId, student: studentId } },
      { new: true, upsert: true, runValidators: true }
    )
      .populate('student', 'fullName studentId registerNumber department course yearOfStudy email mobileNumber cgpa profilePhoto')
      .populate('drive', 'companyName role packageLPA location driveDate');

    res.status(201).json({
      success: true,
      message: 'Placement record saved successfully',
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/placements/records/:id
 */
const updatePlacementRecord = async (req, res, next) => {
  try {
    const body = req.body;
    const record = await PlacementRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }

    if (body.stage) record.stage = body.stage;
    if (body.interviewRound !== undefined) record.interviewRound = body.interviewRound;
    if (body.interviewDate) record.interviewDate = new Date(body.interviewDate);
    if (body.interviewMode) record.interviewMode = body.interviewMode;
    if (body.venueOrLink !== undefined) record.venueOrLink = body.venueOrLink;
    if (body.offerPackageLPA !== undefined && body.offerPackageLPA !== '') {
      record.offerPackageLPA = Number(body.offerPackageLPA);
    }
    if (body.offerDate) record.offerDate = new Date(body.offerDate);
    if (body.joiningDate) record.joiningDate = new Date(body.joiningDate);
    if (body.notes !== undefined) record.notes = body.notes;

    await record.save();
    const populated = await PlacementRecord.findById(record._id)
      .populate('student', 'fullName studentId registerNumber department course yearOfStudy email mobileNumber cgpa profilePhoto')
      .populate('drive', 'companyName role packageLPA location driveDate');

    res.json({ success: true, message: 'Placement record updated', data: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/placements/records/:id
 */
const deletePlacementRecord = async (req, res, next) => {
  try {
    const deleted = await PlacementRecord.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }
    res.json({ success: true, message: 'Placement record deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlacementOverview,
  getDrives,
  createDrive,
  updateDrive,
  deleteDrive,
  checkDriveEligibility,
  getPlacementRecords,
  createOrUpdatePlacementRecord,
  updatePlacementRecord,
  deletePlacementRecord,
};
