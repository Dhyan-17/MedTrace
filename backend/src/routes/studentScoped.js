const express = require('express');
const router = express.Router({ mergeParams: true });
const { signup, login } = require('../controllers/authController');
const meRoutes = require('./me');
const academicsRoutes = require('./academics');
const practiceCaseRoutes = require('./practiceCase');
const caseLogRoutes = require('./caseLog');
const analyticsRoutes = require('./analytics');
const profileRoutes = require('./profile');

router.post('/students/signup', signup);
router.post('/students/login', login);
router.use('/students/me', meRoutes);

router.use('/academics', academicsRoutes);
// practiceCase must be mounted before caseLog to prevent overlaps
router.use('/case-log/practice', practiceCaseRoutes);
router.use('/case-log', caseLogRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/profile', profileRoutes);

module.exports = router;
