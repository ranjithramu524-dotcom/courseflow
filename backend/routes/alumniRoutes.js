const express = require('express');
const router = express.Router();
const {
  getAlumni,
  createAlumni,
  deleteAlumni,
  getMentorshipRequests,
  createMentorshipRequest,
  updateMentorshipStatus,
} = require('../controllers/alumniController');

router.route('/mentorships').get(getMentorshipRequests).post(createMentorshipRequest);
router.patch('/mentorships/:id', updateMentorshipStatus);

router.route('/').get(getAlumni).post(createAlumni);
router.delete('/:id', deleteAlumni);

module.exports = router;
