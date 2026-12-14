const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getResidentStats,
  getCollectorStats,
} = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getTransactions);
router.post('/', protect, createTransaction);
router.get(
  '/resident-stats',
  protect,
  authorize('resident'),
  getResidentStats
);
router.get(
  '/collector-stats',
  protect,
  authorize('collector', 'recycling_company'),
  getCollectorStats
);

module.exports = router;
