const express = require('express');
const router = express.Router();
const {
  getStudentResumeData,
  saveResumeConfig,
  addResumeExperience,
  removeResumeExperience,
} = require('../controllers/resumeController');

router.route('/:studentId').get(getStudentResumeData).put(saveResumeConfig);
router.post('/:studentId/experiences', addResumeExperience);
router.delete('/:studentId/experiences/:expId', removeResumeExperience);

module.exports = router;
