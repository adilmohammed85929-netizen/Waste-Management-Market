const CollectionRequest = require('../models/CollectionRequest');
const WasteListing = require('../models/WasteListing');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.createCollectionRequest = async (req, res, next) => {
  try {
    const {
      listingId,
      collectionType,
      scheduledDate,
      timeSlot,
      offeredPrice,
      notes,
    } = req.body;

    const listing = await WasteListing.findById(listingId);
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: 'Waste listing not found.' });
    }

    if (listing.approvalStatus !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'This listing has not been approved for collection yet.',
      });
    }

    if (['Completed', 'Cancelled'].includes(listing.listingStatus)) {
      return res.status(400).json({
        success: false,
        message: `Listing is already ${listing.listingStatus.toLowerCase()}.`,
      });
    }

    if (String(listing.sellerId) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request collection for your own listing.',
      });
    }

    const existingActive = await CollectionRequest.findOne({
      listingId: listing._id,
      collectorId: req.user._id,
      status: { $in: ['Pending', 'Accepted', 'Scheduled', 'Picked Up'] },
    });

    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active collection request for this listing.',
      });
    }

    const request = await CollectionRequest.create({
      listingId: listing._id,
      sellerId: listing.sellerId,
      collectorId: req.user._id,
      collectionType: collectionType || 'Pickup',
      scheduledDate,
      timeSlot,
      offeredPrice: offeredPrice !== undefined ? Number(offeredPrice) : listing.price,
      notes: notes || '',
      status: 'Pending',
    });

    if (listing.listingStatus === 'Available') {
      listing.listingStatus = 'Requested';
      await listing.save();
    }

    await Notification.create({
      userId: listing.sellerId,
      title: 'New Collection Request Received',
      message: `${req.user.companyName || req.user.name} requested ${request.collectionType} for "${listing.title}" on ${scheduledDate} (${timeSlot}).`,
      type: 'collection',
      link: '/dashboard/resident',
    });

    const populated = await CollectionRequest.findById(request._id)
      .populate('listingId')
      .populate('sellerId', 'name phone address averageRating')
      .populate('collectorId', 'name companyName role phone address averageRating');

    res.status(201).json({
      success: true,
      message: 'Collection request sent to the resident!',
      request: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getCollectionRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (req.user.role === 'resident') {
      filter.sellerId = req.user._id;
    } else if (
      req.user.role === 'collector' ||
      req.user.role === 'recycling_company'
    ) {
      filter.collectorId = req.user._id;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const requests = await CollectionRequest.find(filter)
      .populate('listingId')
      .populate('sellerId', 'name phone address averageRating')
      .populate('collectorId', 'name companyName role phone address averageRating')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateCollectionStatus = async (req, res, next) => {
  try {
    const { status, scheduledDate, timeSlot, paymentMethod } = req.body;
    const request = await CollectionRequest.findById(req.params.id).populate(
      'listingId'
    );

    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: 'Collection request not found.' });
    }

    const isSeller = String(request.sellerId) === String(req.user._id);
    const isCollector = String(request.collectorId) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isSeller && !isCollector && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this collection request.',
      });
    }

    // Role checks for specific transitions
    if (status === 'Accepted' && !isSeller && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the resident (seller) can accept a collection request.',
      });
    }

    if (['Scheduled', 'Picked Up', 'Completed'].includes(status) && !isCollector && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned collector or admin can advance pickup status.',
      });
    }

    if (scheduledDate) request.scheduledDate = scheduledDate;
    if (timeSlot) request.timeSlot = timeSlot;

    const previousStatus = request.status;
    request.status = status;
    await request.save();

    const listing = await WasteListing.findById(request.listingId?._id || request.listingId);

    if (listing) {
      if (status === 'Accepted' || status === 'Scheduled') {
        listing.listingStatus = 'Scheduled';
        await listing.save();
        // Auto-cancel competing pending requests on the same listing when accepted
        if (status === 'Accepted') {
          await CollectionRequest.updateMany(
            {
              listingId: listing._id,
              _id: { $ne: request._id },
              status: 'Pending',
            },
            { status: 'Cancelled' }
          );
        }
      } else if (status === 'Completed') {
        listing.listingStatus = 'Completed';
        await listing.save();
      } else if (status === 'Cancelled') {
        const remaining = await CollectionRequest.countDocuments({
          listingId: listing._id,
          _id: { $ne: request._id },
          status: { $in: ['Pending', 'Accepted', 'Scheduled', 'Picked Up'] },
        });
        listing.listingStatus = remaining > 0 ? 'Requested' : 'Available';
        await listing.save();
      }
    }

    // Create transaction and award points when transitioning to Completed
    if (status === 'Completed' && previousStatus !== 'Completed' && listing) {
      const existingTx = await Transaction.findOne({
        collectionRequestId: request._id,
      });

      if (!existingTx) {
        const amount = request.offeredPrice ?? listing.price;
        const quantity = listing.quantity;
        await Transaction.create({
          listingId: listing._id,
          collectionRequestId: request._id,
          buyerId: request.collectorId,
          sellerId: request.sellerId,
          amount,
          quantity,
          paymentMethod: paymentMethod || 'UPI',
          paymentStatus: 'Completed',
        });

        const pointsEarned = Math.max(10, Math.round(quantity * 5));
        await User.findByIdAndUpdate(request.sellerId, {
          $inc: { rewardPoints: pointsEarned, totalKgRecycled: quantity },
        });
        await User.findByIdAndUpdate(request.collectorId, {
          $inc: { totalKgRecycled: quantity },
        });

        await Notification.insertMany([
          {
            userId: request.sellerId,
            title: 'Collection Completed & Payment Recorded!',
            message: `Earned ₹${amount} and +${pointsEarned} EcoPoints for "${listing.title}" (${quantity} kg).`,
            type: 'transaction',
            link: '/dashboard/resident',
          },
          {
            userId: request.collectorId,
            title: 'Collection Marked Completed',
            message: `Completed collection of "${listing.title}" (${quantity} kg) for ₹${amount}.`,
            type: 'collection',
            link: '/dashboard/collector',
          },
        ]);
      }
    } else {
      const notifyTarget = isSeller ? request.collectorId : request.sellerId;
      await Notification.create({
        userId: notifyTarget,
        title: `Collection Request ${status}`,
        message: `Collection for "${listing?.title || 'Waste Listing'}" is now ${status}.`,
        type: 'collection',
        link: isSeller ? '/dashboard/collector' : '/dashboard/resident',
      });
    }

    const populated = await CollectionRequest.findById(request._id)
      .populate('listingId')
      .populate('sellerId', 'name phone address averageRating')
      .populate('collectorId', 'name companyName role phone address averageRating');

    res.json({
      success: true,
      message: `Collection status updated to ${status}.`,
      request: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.reportIssue = async (req, res, next) => {
  try {
    const { reason, resolved } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: 'Collection request not found.' });
    }

    if (req.user.role === 'admin' && resolved !== undefined) {
      request.reportedIssue.resolved = Boolean(resolved);
    } else {
      request.reportedIssue = {
        hasIssue: true,
        reason: reason || 'Issue reported with collection schedule',
        resolved: false,
      };
    }

    await request.save();

    res.json({
      success: true,
      message:
        req.user.role === 'admin' && resolved
          ? 'Issue marked as resolved.'
          : 'Issue reported to community administrators.',
      request,
    });
  } catch (err) {
    next(err);
  }
};
