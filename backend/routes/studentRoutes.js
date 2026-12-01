const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { validateStudent } = require('../middleware/validateStudent');
const {
  getNextStudentId,
  createStudent,
  getStudents,
  searchStudents,
  getStudentStats,
  getStudentById,
  updateStudent,
  updateStudentStatus,
  deleteStudent,
} = require('../controllers/studentController');

// Static / specialized routes before parameterized :id routes
router.get('/next-id', getNextStudentId);
router.get('/stats', getStudentStats);
router.get('/search', searchStudents);

router
  .route('/')
  .get(getStudents)
  .post(upload.single('profilePhoto'), validateStudent, createStudent);

router
  .route('/:id')
  .get(getStudentById)
  .put(upload.single('profilePhoto'), validateStudent, updateStudent)
  .delete(deleteStudent);

router.patch('/:id/status', updateStudentStatus);

module.exports = router;
