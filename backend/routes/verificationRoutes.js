const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const {
  getVerifications,
  uploadVerificationDocument,
  reviewVerificationDocument,
  deleteVerificationDocument,
} = require('../controllers/verificationController');

router
  .route('/')
  .get(getVerifications)
  .post(upload.uploadDocument.single('file'), uploadVerificationDocument);

router.patch('/:id/review', reviewVerificationDocument);
router.delete('/:id', deleteVerificationDocument);

module.exports = router;
