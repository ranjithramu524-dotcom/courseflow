const express = require('express');
const router = express.Router();
const {
  getCatalog,
  addCourseToCatalog,
  generateRecommendations,
  toggleBookmark,
} = require('../controllers/recommendationController');

router.route('/catalog').get(getCatalog).post(addCourseToCatalog);
router.post('/match', generateRecommendations);
router.post('/bookmarks', toggleBookmark);

module.exports = router;
