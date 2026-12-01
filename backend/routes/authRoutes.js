const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { validateStudent } = require('../middleware/validateStudent');
const { registerStudentAccount, login, getMe } = require('../controllers/authController');

router.post('/login', login);
router.post('/register-student', upload.single('profilePhoto'), validateStudent, registerStudentAccount);
router.get('/me', getMe);

module.exports = router;
