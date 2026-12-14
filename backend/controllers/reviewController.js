const Review = require('../models/Review');
const User = require('../models/User');

exports.addReview = async (req, res, next) => {
  try {
    const { reviewedUserId, collectionRequestId, rating, comment } = req.body;

    if (!reviewedUserId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Reviewed user, rating (1-5), and comment are required.',
      });
    }

    if (String(reviewedUserId) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot review yourself.',
      });
    }

    const review = await Review.create({
      reviewerId: req.user._id,
      reviewedUserId,
      collectionRequestId,
      rating: Number(rating),
      comment,
    });

    const stats = await Review.aggregate([
      { $match: { reviewedUserId: review.reviewedUserId } },
      {
        $group: {
          _id: '$reviewedUserId',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await User.findByIdAndUpdate(reviewedUserId, {
        averageRating: Number(stats[0].avgRating.toFixed(1)),
        reviewCount: stats[0].count,
      });
    }

    const populated = await review.populate(
      'reviewerId',
      'name role profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted! Thank you for your feedback.',
      review: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewedUserId: req.params.userId })
      .populate('reviewerId', 'name role profileImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};
