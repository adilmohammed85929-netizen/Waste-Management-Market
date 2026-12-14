const WasteListing = require('../models/WasteListing');
const CollectionRequest = require('../models/CollectionRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { resolveUploadedFileUrl } = require('../middleware/uploadMiddleware');

exports.createListing = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      quantity,
      price,
      location,
      fullAddress,
      availableDates,
      imageUrl,
    } = req.body;

    let parsedDates = [];
    if (Array.isArray(availableDates)) {
      parsedDates = availableDates;
    } else if (typeof availableDates === 'string' && availableDates.trim()) {
      try {
        parsedDates = JSON.parse(availableDates);
      } catch {
        parsedDates = availableDates
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean);
      }
    }

    const image = req.file
      ? resolveUploadedFileUrl(req.file)
      : imageUrl || '';

    const listing = await WasteListing.create({
      title,
      description,
      category,
      image,
      quantity: Number(quantity),
      price: Number(price),
      location,
      fullAddress: fullAddress || req.user.address?.street || '',
      availableDates: parsedDates,
      sellerId: req.user._id,
      approvalStatus: 'pending',
      listingStatus: 'Available',
    });

    const admins = await User.find({ role: 'admin' }).select('_id');
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          userId: admin._id,
          title: 'New Waste Listing Pending Approval',
          message: `${req.user.name} submitted "${listing.title}" (${listing.quantity} kg) in ${listing.location}.`,
          type: 'listing',
          link: '/dashboard/admin',
        }))
      );
    }

    const populated = await listing.populate(
      'sellerId',
      'name phone address averageRating reviewCount'
    );

    res.status(201).json({
      success: true,
      message:
        'Waste listing created! It is pending administrator approval before appearing publicly.',
      listing: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getListings = async (req, res, next) => {
  try {
    const {
      search,
      category,
      location,
      minPrice,
      maxPrice,
      minQuantity,
      maxQuantity,
      approvalStatus,
      listingStatus,
      sellerId,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (approvalStatus === 'all') {
      // Admin can query all
    } else if (approvalStatus) {
      filter.approvalStatus = approvalStatus;
    } else {
      filter.approvalStatus = 'approved';
    }

    if (listingStatus && listingStatus !== 'all') {
      filter.listingStatus = listingStatus;
    } else if (!sellerId && approvalStatus !== 'all') {
      filter.listingStatus = { $in: ['Available', 'Requested'] };
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (location && location !== 'All') {
      filter.location = { $regex: location, $options: 'i' };
    }

    if (sellerId) {
      filter.sellerId = sellerId;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined)
        filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined)
        filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (minQuantity !== undefined || maxQuantity !== undefined) {
      filter.quantity = {};
      if (minQuantity !== '' && minQuantity !== undefined)
        filter.quantity.$gte = Number(minQuantity);
      if (maxQuantity !== '' && maxQuantity !== undefined)
        filter.quantity.$lte = Number(maxQuantity);
      if (Object.keys(filter.quantity).length === 0) delete filter.quantity;
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }, { category: regex }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'qty_desc') sortObj = { quantity: -1 };
    else if (sort === 'oldest') sortObj = { createdAt: 1 };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      WasteListing.find(filter)
        .populate(
          'sellerId',
          'name phone address averageRating reviewCount rewardPoints isDemo'
        )
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      WasteListing.countDocuments(filter),
    ]);

    res.json({
      success: true,
      listings,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyListings = async (req, res, next) => {
  try {
    const listings = await WasteListing.find({ sellerId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const listingIds = listings.map((l) => l._id);
    const requests = await CollectionRequest.find({
      listingId: { $in: listingIds },
    })
      .populate('collectorId', 'name companyName role phone averageRating')
      .sort({ createdAt: -1 })
      .lean();

    const reqByListing = {};
    for (const r of requests) {
      const key = String(r.listingId);
      if (!reqByListing[key]) reqByListing[key] = [];
      reqByListing[key].push(r);
    }

    const enriched = listings.map((l) => ({
      ...l,
      requests: reqByListing[String(l._id)] || [],
    }));

    res.json({
      success: true,
      listings: enriched,
    });
  } catch (err) {
    next(err);
  }
};

exports.getListingById = async (req, res, next) => {
  try {
    const listing = await WasteListing.findById(req.params.id).populate(
      'sellerId',
      'name email phone address profileImage averageRating reviewCount rewardPoints totalKgRecycled createdAt isDemo'
    );

    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: 'Waste listing not found.' });
    }

    const requestCount = await CollectionRequest.countDocuments({
      listingId: listing._id,
      status: { $ne: 'Cancelled' },
    });

    res.json({
      success: true,
      listing,
      requestCount,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateListing = async (req, res, next) => {
  try {
    const listing = await WasteListing.findById(req.params.id);
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: 'Waste listing not found.' });
    }

    if (
      String(listing.sellerId) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this listing.',
      });
    }

    const {
      title,
      description,
      category,
      quantity,
      price,
      location,
      fullAddress,
      availableDates,
      listingStatus,
      imageUrl,
    } = req.body;

    if (title) listing.title = title;
    if (description) listing.description = description;
    if (category) listing.category = category;
    if (quantity !== undefined) listing.quantity = Number(quantity);
    if (price !== undefined) listing.price = Number(price);
    if (location) listing.location = location;
    if (fullAddress !== undefined) listing.fullAddress = fullAddress;
    if (listingStatus) listing.listingStatus = listingStatus;

    if (availableDates !== undefined) {
      if (Array.isArray(availableDates)) {
        listing.availableDates = availableDates;
      } else if (typeof availableDates === 'string') {
        try {
          listing.availableDates = JSON.parse(availableDates);
        } catch {
          listing.availableDates = availableDates
            .split(',')
            .map((d) => d.trim())
            .filter(Boolean);
        }
      }
    }

    if (req.file) {
      listing.image = resolveUploadedFileUrl(req.file);
    } else if (imageUrl !== undefined) {
      listing.image = imageUrl;
    }

    await listing.save();
    const updated = await listing.populate(
      'sellerId',
      'name phone address averageRating reviewCount'
    );

    res.json({
      success: true,
      message: 'Listing updated successfully.',
      listing: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await WasteListing.findById(req.params.id);
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: 'Waste listing not found.' });
    }

    if (
      String(listing.sellerId) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing.',
      });
    }

    await CollectionRequest.updateMany(
      { listingId: listing._id, status: { $in: ['Pending', 'Accepted', 'Scheduled'] } },
      { status: 'Cancelled' }
    );
    await listing.deleteOne();

    res.json({
      success: true,
      message: 'Listing deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

exports.approveListing = async (req, res, next) => {
  try {
    const { approvalStatus, rejectionReason } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid approval status.',
      });
    }

    const listing = await WasteListing.findById(req.params.id);
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: 'Waste listing not found.' });
    }

    listing.approvalStatus = approvalStatus;
    listing.rejectionReason =
      approvalStatus === 'rejected' ? rejectionReason || 'Did not meet guidelines' : '';
    await listing.save();

    await Notification.create({
      userId: listing.sellerId,
      title:
        approvalStatus === 'approved'
          ? 'Waste Listing Approved'
          : 'Waste Listing Rejected',
      message:
        approvalStatus === 'approved'
          ? `Your listing "${listing.title}" is now live on the EcoCycle Marketplace!`
          : `Your listing "${listing.title}" was rejected: ${listing.rejectionReason}`,
      type: 'listing',
      link: '/dashboard/resident',
    });

    res.json({
      success: true,
      message: `Listing ${approvalStatus} successfully.`,
      listing,
    });
  } catch (err) {
    next(err);
  }
};
