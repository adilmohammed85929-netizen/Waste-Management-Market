const express = require('express');
const router = express.Router();
const {
  getAdminDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAnalytics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getAdminDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/analytics', getAnalytics);

module.exports = router;
