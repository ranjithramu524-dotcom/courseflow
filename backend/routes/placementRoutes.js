const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/placementController');

router.get('/overview', getPlacementOverview);

router.route('/drives').get(getDrives).post(createDrive);
router.route('/drives/:id').put(updateDrive).delete(deleteDrive);
router.get('/drives/:id/eligibility', checkDriveEligibility);

router.route('/records').get(getPlacementRecords).post(createOrUpdatePlacementRecord);
router.route('/records/:id').put(updatePlacementRecord).delete(deletePlacementRecord);

module.exports = router;
