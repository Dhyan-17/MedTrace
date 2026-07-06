const express = require('express');
const { requireAdminAuth } = require('../middleware/auth');
const { getStudents, getStudentById, updateStudentStatus, unlockOverride, cooldownOverride } = require('../controllers/adminStudentsController');

const router = express.Router({ mergeParams: true });

router.use(requireAdminAuth);

router.get('/', getStudents);
router.get('/:id', getStudentById);
router.put('/:id/status', updateStudentStatus);
router.put('/:id/unlock-override', unlockOverride);
router.put('/:id/cooldown-override', cooldownOverride);

module.exports = router;
