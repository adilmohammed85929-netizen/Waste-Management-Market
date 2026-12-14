const User = require('../models/User');
const Review = require('../models/Review');
const WasteListing = require('../models/WasteListing');
const { resolveUploadedFileUrl } = require('../middleware/uploadMiddleware');

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name email phone role companyName address profileImage accountStatus rewardPoints totalKgRecycled averageRating reviewCount createdAt isDemo'
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const reviews = await Review.find({ reviewedUserId: user._id })
      .populate('reviewerId', 'name role profileImage')
      .sort({ createdAt: -1 })
      .limit(10);

    const listingCount = await WasteListing.countDocuments({ sellerId: user._id });

    res.json({
      success: true,
      user,
      reviews,
      listingCount,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { name, phone, companyName, address, currentPassword, newPassword } =
      req.body;

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (companyName !== undefined) user.companyName = companyName;

    if (address) {
      const parsedAddress =
        typeof address === 'string' ? JSON.parse(address) : address;
      user.address = {
        ...user.address.toObject(),
        ...parsedAddress,
      };
    }

    if (req.file) {
      user.profileImage = resolveUploadedFileUrl(req.file);
    } else if (req.body.profileImage !== undefined) {
      user.profileImage = req.body.profileImage;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your current password to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    const updated = await User.findById(user._id).select('-password');
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getLeaderboard = async (_req, res, next) => {
  try {
    const topResidents = await User.find({
      role: 'resident',
      accountStatus: 'active',
    })
      .select('name address rewardPoints totalKgRecycled averageRating isDemo')
      .sort({ rewardPoints: -1, totalKgRecycled: -1 })
      .limit(10);

    const topCollectors = await User.find({
      role: { $in: ['collector', 'recycling_company'] },
      accountStatus: 'active',
    })
      .select(
        'name companyName role address totalKgRecycled averageRating reviewCount isDemo'
      )
      .sort({ totalKgRecycled: -1, averageRating: -1 })
      .limit(10);

    res.json({
      success: true,
      topResidents,
      topCollectors,
    });
  } catch (err) {
    next(err);
  }
};
