const express = require('express');
const router = express.Router();
const {
  getUserById,
  updateProfile,
  getLeaderboard,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/leaderboard', getLeaderboard);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.get('/:id', getUserById);

module.exports = router;
