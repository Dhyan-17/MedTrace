const express = require('express');
const { requireAuth, populateUser } = require('../middleware/auth');
const { getMe, getDashboard } = require('../controllers/meController');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, populateUser);

router.get('/', getMe);
router.get('/dashboard', getDashboard);

module.exports = router;
