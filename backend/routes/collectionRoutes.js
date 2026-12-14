const express = require('express');
const router = express.Router();
const {
  createCollectionRequest,
  getCollectionRequests,
  updateCollectionStatus,
  reportIssue,
} = require('../controllers/collectionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getCollectionRequests);
router.post(
  '/',
  protect,
  authorize('collector', 'recycling_company'),
  createCollectionRequest
);
router.patch('/:id/status', protect, updateCollectionStatus);
router.patch('/:id/issue', protect, reportIssue);

module.exports = router;
