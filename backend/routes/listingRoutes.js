const express = require('express');
const router = express.Router();
const {
  createListing,
  getListings,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
  approveListing,
} = require('../controllers/listingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getListings);
router.get('/my', protect, authorize('resident', 'admin'), getMyListings);
router.get('/:id', getListingById);
router.post(
  '/',
  protect,
  authorize('resident'),
  upload.single('image'),
  createListing
);
router.put(
  '/:id',
  protect,
  authorize('resident', 'admin'),
  upload.single('image'),
  updateListing
);
router.delete('/:id', protect, authorize('resident', 'admin'), deleteListing);
router.patch('/:id/approve', protect, authorize('admin'), approveListing);

module.exports = router;
