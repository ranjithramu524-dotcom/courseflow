const express = require('express');
const router = express.Router();
const {
  listPortfolios,
  getStudentPortfolio,
  updatePortfolioProfile,
  addSkill,
  removeSkill,
  addProject,
  removeProject,
  addCertificate,
  removeCertificate,
  addAchievement,
  removeAchievement,
} = require('../controllers/portfolioController');

router.get('/', listPortfolios);
router.get('/student/:studentId', getStudentPortfolio);
router.put('/student/:studentId', updatePortfolioProfile);

router.post('/student/:studentId/skills', addSkill);
router.delete('/student/:studentId/skills/:itemId', removeSkill);

router.post('/student/:studentId/projects', addProject);
router.delete('/student/:studentId/projects/:itemId', removeProject);

router.post('/student/:studentId/certificates', addCertificate);
router.delete('/student/:studentId/certificates/:itemId', removeCertificate);

router.post('/student/:studentId/achievements', addAchievement);
router.delete('/student/:studentId/achievements/:itemId', removeAchievement);

module.exports = router;
