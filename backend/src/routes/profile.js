const express = require('express');
const { requireAuth, populateUser } = require('../middleware/auth');
const { uploadDocument: uploadDocMiddleware } = require('../middleware/upload');
const {
  getProfile,
  updatePersonalInfo,
  updateAcademicDetails,
  uploadDocument,
  deleteDocument,
  changePassword,
} = require('../controllers/profileController');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, populateUser);

router.get('/', getProfile);
router.put('/personal-info', updatePersonalInfo);
router.put('/academic-details', updateAcademicDetails);
router.post('/documents', uploadDocMiddleware.single('file'), uploadDocument);
router.delete('/documents/:docId', deleteDocument);
router.put('/security/password', changePassword);

module.exports = router;
