const express = require('express');
const router = express.Router();
const {
  getPublicStats,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getCampaigns,
  createCampaign,
  submitContactMessage,
  getContactMessages,
  markMessageReviewed,
} = require('../controllers/communityController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/public-stats', getPublicStats);
router.get('/announcements', getAnnouncements);
router.post('/announcements', protect, authorize('admin'), createAnnouncement);
router.delete('/announcements/:id', protect, authorize('admin'), deleteAnnouncement);
router.get('/campaigns', getCampaigns);
router.post('/campaigns', protect, authorize('admin'), createCampaign);
router.post('/contact', submitContactMessage);
router.get('/contact', protect, authorize('admin'), getContactMessages);
router.patch('/contact/:id/reviewed', protect, authorize('admin'), markMessageReviewed);

module.exports = router;
