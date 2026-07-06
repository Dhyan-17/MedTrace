const express = require('express');
const { requireAuth, populateUser } = require('../middleware/auth');
const { getOverview, dailyCheckin, getBooks, accessBook, getUnlockStatus } = require('../controllers/academicsController');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, populateUser);

router.get('/overview', getOverview);
router.post('/checkin', dailyCheckin);
router.get('/books', getBooks);
router.post('/books/:id/access', accessBook);
router.get('/unlock-status', getUnlockStatus);

module.exports = router;
