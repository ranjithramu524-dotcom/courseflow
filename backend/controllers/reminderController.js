const Reminder = require('../models/Reminder');

const computeUrgency = (dueDate, status) => {
  if (status !== 'Active') return 'Resolved';
  const now = new Date();
  const due = new Date(dueDate);
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Due Today';
  if (diffDays <= 3) return 'Due Soon';
  return 'Upcoming';
};

/**
 * GET /api/reminders
 */
const getReminders = async (req, res, next) => {
  try {
    const { category = 'All', priority = 'All', status = 'All', search = '' } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (status && status !== 'All') filter.status = status;

    let reminders = await Reminder.find(filter)
      .populate('student', 'fullName studentId department email')
      .sort({ dueDate: 1 })
      .lean();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      reminders = reminders.filter(
        (r) =>
          r.title?.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q) ||
          r.student?.fullName?.toLowerCase().includes(q)
      );
    }

    const enriched = reminders.map((r) => ({
      ...r,
      urgency: computeUrgency(r.dueDate, r.status),
    }));

    const allActive = await Reminder.find({ status: 'Active' }).lean();
    let overdueCount = 0;
    let dueSoonCount = 0;
    const byCategory = {
      Exam: 0,
      'Fee Payment': 0,
      Assignment: 0,
      'Attendance Warning': 0,
    };

    for (const r of allActive) {
      if (Object.prototype.hasOwnProperty.call(byCategory, r.category)) {
        byCategory[r.category] += 1;
      }
      const urg = computeUrgency(r.dueDate, r.status);
      if (urg === 'Overdue') overdueCount += 1;
      if (urg === 'Due Today' || urg === 'Due Soon') dueSoonCount += 1;
    }

    res.json({
      success: true,
      data: enriched,
      summary: {
        totalActive: allActive.length,
        overdueCount,
        dueSoonCount,
        byCategory,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reminders
 */
const createReminder = async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.title || !body.category || !body.dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, and due date are required',
      });
    }

    const reminder = await Reminder.create({
      title: String(body.title).trim(),
      category: body.category,
      description: body.description ? String(body.description).trim() : '',
      dueDate: new Date(body.dueDate),
      priority: body.priority || 'Medium',
      targetType: body.targetType || 'All Students',
      department: body.department ? String(body.department).trim() : '',
      student: body.studentId || null,
      amountDue: body.amountDue !== undefined && body.amountDue !== '' ? Number(body.amountDue) : undefined,
      attendancePercent:
        body.attendancePercent !== undefined && body.attendancePercent !== ''
          ? Number(body.attendancePercent)
          : undefined,
      status: 'Active',
    });

    const populated = await Reminder.findById(reminder._id)
      .populate('student', 'fullName studentId department email')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Smart reminder created',
      data: { ...populated, urgency: computeUrgency(populated.dueDate, populated.status) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/reminders/:id
 */
const updateReminder = async (req, res, next) => {
  try {
    const body = req.body;
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }

    if (body.title !== undefined) reminder.title = String(body.title).trim();
    if (body.category) reminder.category = body.category;
    if (body.description !== undefined) reminder.description = String(body.description).trim();
    if (body.dueDate) reminder.dueDate = new Date(body.dueDate);
    if (body.priority) reminder.priority = body.priority;
    if (body.targetType) reminder.targetType = body.targetType;
    if (body.department !== undefined) reminder.department = String(body.department).trim();
    if (body.studentId !== undefined) reminder.student = body.studentId || null;
    if (body.amountDue !== undefined) {
      reminder.amountDue = body.amountDue === '' ? undefined : Number(body.amountDue);
    }
    if (body.attendancePercent !== undefined) {
      reminder.attendancePercent =
        body.attendancePercent === '' ? undefined : Number(body.attendancePercent);
    }
    if (body.status) reminder.status = body.status;

    await reminder.save();
    const populated = await Reminder.findById(reminder._id)
      .populate('student', 'fullName studentId department email')
      .lean();

    res.json({
      success: true,
      message: 'Reminder updated',
      data: { ...populated, urgency: computeUrgency(populated.dueDate, populated.status) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reminders/:id/status
 */
const updateReminderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Active', 'Completed', 'Dismissed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('student', 'fullName studentId department email')
      .lean();

    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }

    res.json({
      success: true,
      message: `Reminder marked as ${status}`,
      data: { ...reminder, urgency: computeUrgency(reminder.dueDate, reminder.status) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reminders/:id
 */
const deleteReminder = async (req, res, next) => {
  try {
    const deleted = await Reminder.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }
    res.json({ success: true, message: 'Reminder deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReminders,
  createReminder,
  updateReminder,
  updateReminderStatus,
  deleteReminder,
};
