const express = require('express');
const router = express.Router();
const {
  getTests,
  createTest,
  deleteTest,
  submitTestAttempt,
  getAttempts,
} = require('../controllers/assessmentController');

router.route('/tests').get(getTests).post(createTest);
router.delete('/tests/:id', deleteTest);
router.post('/tests/:id/submit', submitTestAttempt);
router.get('/attempts', getAttempts);

module.exports = router;
