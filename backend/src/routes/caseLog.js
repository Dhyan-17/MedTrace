const express = require('express');
const { requireAuth, populateUser, requireRealCaseLogAccess } = require('../middleware/auth');
const { getCaseLogs, createCaseLog, getCaseLogById, updateCaseLog } = require('../controllers/caseLogController');

const router = express.Router({ mergeParams: true });

// All real case log routes require auth + full user + caseLogAccessMode === 'real'
router.use(requireAuth, populateUser, requireRealCaseLogAccess);

router.get('/', getCaseLogs);
router.post('/', createCaseLog);
router.get('/:id', getCaseLogById);
router.put('/:id', updateCaseLog);

module.exports = router;
