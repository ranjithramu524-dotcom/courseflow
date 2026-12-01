const express = require('express');
const router = express.Router();
const {
  getReminders,
  createReminder,
  updateReminder,
  updateReminderStatus,
  deleteReminder,
} = require('../controllers/reminderController');

router.route('/').get(getReminders).post(createReminder);
router.route('/:id').put(updateReminder).delete(deleteReminder);
router.patch('/:id/status', updateReminderStatus);

module.exports = router;
