const express = require('express');
const { requireAdminAuth } = require('../middleware/auth');
const { getSettings, updateSettings, getCooldownQueue } = require('../controllers/adminUnlockController');

const router = express.Router();

router.use(requireAdminAuth);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.get('/cooldown-queue', getCooldownQueue);

module.exports = router;
