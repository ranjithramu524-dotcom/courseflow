const express = require('express');
const router = express.Router();
const {
  getEvents,
  createEvent,
  deleteEvent,
  getCertificates,
  issueCertificates,
  deleteCertificate,
} = require('../controllers/eventController');

router.get('/certificates', getCertificates);
router.delete('/certificates/:certId', deleteCertificate);

router.route('/').get(getEvents).post(createEvent);
router.delete('/:id', deleteEvent);
router.post('/:eventId/certificates', issueCertificates);

module.exports = router;
