const express = require('express');
const { requireAuth, populateUser } = require('../middleware/auth');
const {
  getPracticeCases,
  createPracticeCase,
  getPracticeCaseById,
  updatePracticeCase,
  submitForReview,
  getPracticeProgress,
} = require('../controllers/practiceCaseController');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, populateUser);

// GET /progress must come before GET /:id to avoid route collision
router.get('/progress', getPracticeProgress);
router.get('/', getPracticeCases);
router.post('/', createPracticeCase);
router.get('/:id', getPracticeCaseById);
router.put('/:id', updatePracticeCase);
router.post('/:id/submit-review', submitForReview);

module.exports = router;
