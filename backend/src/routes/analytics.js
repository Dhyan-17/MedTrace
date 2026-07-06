const express = require('express');
const { requireAuth, populateUser } = require('../middleware/auth');
const { getStreak, getAccuracy, getReadinessScore, getProgressOverview, getReport, exportReport } = require('../controllers/analyticsController');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, populateUser);

router.get('/streak', getStreak);
router.get('/accuracy', getAccuracy);
router.get('/readiness-score', getReadinessScore);
router.get('/progress-overview', getProgressOverview);
router.get('/report/export', exportReport); // Must come before /report
router.get('/report', getReport);

module.exports = router;
