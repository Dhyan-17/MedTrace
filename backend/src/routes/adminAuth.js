const express = require('express');
const { adminLogin, adminRefresh, adminLogout } = require('../controllers/adminAuthController');

const router = express.Router();

router.post('/login', adminLogin);
router.post('/refresh', adminRefresh);
router.post('/logout', adminLogout);

module.exports = router;
