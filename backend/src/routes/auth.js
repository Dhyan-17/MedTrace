const express = require('express');
const rateLimit = require('express-rate-limit');
const { refresh, logout, lookupEmail } = require('../controllers/authController');

const router = express.Router();

// Rate limit: max 50 requests per IP per 15 minutes on lookup-email
const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many lookup requests. Try again later.', code: 'RATE_LIMITED' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/lookup-email', lookupLimiter, lookupEmail);

module.exports = router;
