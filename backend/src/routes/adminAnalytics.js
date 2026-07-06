const express = require('express');
const { requireAdminAuth } = require('../middleware/auth');
const { getOverview } = require('../controllers/adminAnalyticsController');

const router = express.Router({ mergeParams: true });

router.use(requireAdminAuth);

router.get('/overview', getOverview);

module.exports = router;
